local Scene = require("engine.scene.scene")

local Title = {}
Title.__index = Title
setmetatable(Title, { __index = Scene })

function Title.new(context)
    local self = setmetatable(Scene.new(), Title)
    self.context = context
    self.time = 0
    return self
end

function Title:update(dt)
    self.time = self.time + dt
end

function Title:draw()
    self.context.title(self.time)
end

return Title
