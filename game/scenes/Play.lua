local Scene = require("engine.scene.scene")

local Play = {}
Play.__index = Play
setmetatable(Play, { __index = Scene })

local DURATION, MID = 60, 300
local OPEN, ZIP, RECOVER = 0.34, 0.22, 0.75
local REST, FULL = 30, 183

-- Crossing time, signed offset from the seam, color (0 is an urchin).
-- Each row is one possible stitch. Shorter release windows come later.
local course = {
    { 1.42, -76,1}, { 2.06,  94,2},                  { 3.42,-113,0},
    { 5.12, 117,3}, { 5.72,-102,1},                  { 7.05, 119,0},
    { 8.70, -83,2}, { 9.24, 137,3}, { 9.78,-112,1}, {11.10,-104,0},
    {12.48, 123,1}, {13.00,-108,2},                  {14.21, 123,0},
    {15.40,-149,3}, {15.92, 101,2},                  {17.02,-131,0},
    {18.19,  93,3}, {18.71,-143,1}, {19.23, 117,2}, {20.41,  97,0},
    {21.60,-152,1}, {22.14,  97,3},                  {23.14, 116,0},
    {24.20, 142,2}, {24.68, -82,3}, {25.16, 113,1}, {26.16,-109,0},
    {27.27,-107,3}, {27.78, 151,2},                  {28.76, 133,0},
    {29.95,-138,1},                                  {30.97, -95,0},
    {32.02,  93,2}, {32.51,-126,1}, {33.00, 161,3}, {34.05, 115,0},
    {35.13,-111,3}, {35.61, 144,1},                  {36.53,-102,0},
    {37.55, 117,1}, {38.00,-153,2}, {38.45,  81,3}, {39.40, 122,0},
    {40.42,-147,2}, {40.87,  98,3},                  {41.75,-134,0},
    {42.80, 124,3}, {43.25, -78,1}, {43.70, 158,2}, {44.57, 101,0},
    {45.58,-112,1},                                  {46.39, -93,0},
    {47.46,  85,2}, {47.90,-134,3}, {48.34, 161,1}, {49.21, 128,0},
    {50.26,-147,3}, {50.70, 105,2},                  {51.56,-119,0},
    {52.60,  96,1}, {53.03,-159,2}, {53.46, 131,3}, {54.25,  97,0},
    {55.26,-107,2}, {55.71, 157,1},                  {56.52,-126,0},
    {57.58,  83,1}, {58.11,-127,2}, {58.64,  97,3}, {59.17,-158,1},
}

local function clamp(value, low, high)
    return math.max(low, math.min(value, high))
end

local function geometry(width)
    return clamp(width * 0.24, 72, 315), clamp(width / 720, 0.63, 1)
end

-- Integrate speed (174 + t) analytically. Changing the viewport scales the
-- approach, never the crossing times or the distance already travelled.
local function travel(t)
    return (174 + t * 0.5) * t
end

function Play.new(context)
    local self = setmetatable(Scene.new(), Play)
    self.context = context
    self.time, self.scroll, self.next = 0, 0, 1
    self.score, self.banked, self.hearts = 0, 0, 3
    self.phase, self.gap, self.opening = 0, REST, false
    self.recoverUntil, self.ended = 0, false
    self.pending, self.crossed, self.removed = {}, {}, {}
    return self
end

function Play:seal(x)
    local count = #self.pending
    local points = 100 * count + 50 * (count - 1)
    self.score, self.banked = self.score + points, self.banked + count
    for _, id in ipairs(self.pending) do
        local seed = course[id]
        self.context.fx("bloom", id, seed[3], x + self.crossed[id] - self.scroll, MID + seed[2])
    end
    self.pending = {}
    self.context.fx("seal", count, points, x, MID)
end

function Play:step(t, x, size)
    local dt = t - self.time
    self.scroll = self.scroll + (travel(t) - travel(self.time)) * size
    self.time = t
    self.opening = self.context.held and t >= self.recoverUntil and t < DURATION - ZIP
    self.phase = clamp(self.phase + (self.opening and dt / OPEN or -dt / ZIP), 0, 1)
    -- Snap numerical residue so an exact ZIP-length release always scores.
    if self.phase < 1e-8 or t >= DURATION then self.phase = 0 end
    if self.phase > 1 - 1e-8 then self.phase = 1 end
    local p = self.phase
    self.gap = REST + (FULL - REST) * p * p * (3 - 2 * p)
    if p == 0 and #self.pending > 0 then self:seal(x) end

    local id = self.next
    local item = course[id]
    if not item then return end
    local at, offset, color = item[1], item[2], item[3]
    if color == 0 and not self.removed[id] and t >= self.recoverUntil then
        -- Test the approaching circle against the vertical opening. Once
        -- its center has passed, reopening cannot snag an old urchin.
        local dx = (travel(at) - travel(t)) * size
        local dy = math.max(0, math.abs(offset) - self.gap)
        if dx * dx + dy * dy <= (24 * size) ^ 2 then
            self.removed[id] = true
            self.hearts, self.recoverUntil = self.hearts - 1, t + RECOVER
            self.phase, self.gap, self.opening = 0, REST, false
            self.pending = {}
            self.context.fx("hit", id, 0, x + dx, MID + offset)
        end
    end
    if t == at then
        self.crossed[id] = self.scroll
        self.next = id + 1
        if color > 0 and self.opening and math.abs(offset) <= self.gap + 5 then
            self.removed[id] = true
            self.pending[#self.pending + 1] = id
            self.context.fx("catch", id, color, x, MID + offset)
        end
    end
end

function Play:update(dt)
    if self.ended or dt <= 0 then return end
    local x, size = geometry(self.context.width)
    local finish = math.min(DURATION, self.time + dt)
    -- Stop exactly at each crossing even when a slow frame straddles it.
    while self.time < finish do
        local item = course[self.next]
        self:step(math.min(finish, self.time + 1 / 60, item and item[1] or DURATION), x, size)
        if self.hearts == 0 or self.time >= DURATION then
            self.ended = true
            self.context.done(self.hearts > 0, self.score, self.banked)
            break
        end
    end
end

function Play:draw()
    local ctx = self.context
    local x, size = geometry(ctx.width)
    ctx.sea(self.time, DURATION, self.score, self.banked, self.hearts, #self.pending,
        self.scroll, self.gap, self.time < self.recoverUntil)
    local margin = 35 * size
    for id, item in ipairs(course) do
        if not self.removed[id] then
            local delta = self.crossed[id] and (self.crossed[id] - self.scroll)
                or (travel(item[1]) - travel(self.time)) * size
            if x + delta > ctx.width + margin then break end
            if x + delta >= -margin then ctx.item(id, item[3], x + delta, MID + item[2]) end
        end
    end
    ctx.fish(x, self.gap, self.opening)
end

return Play
