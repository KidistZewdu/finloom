local SceneManager = require("engine.scene.sceneManager")
local SceneLoader = require("engine.scene.sceneLoader")
local host = require("js").global.finloom
local context = {width=900, height=600, held=false}

for _, name in ipairs({"sea","item","fish","fx","done","title"}) do
    context[name] = function(...) host[name](host, ...) end
end

local scenes = SceneManager.new(SceneLoader.new({context=context}))
return function(_, scene, dt, width, held)
    context.width, context.held = width, held
    if scene then
        scenes:clearAndPush(scene)
        scenes:processPendingOperations()
    end
    if dt > 0 then scenes:update(dt) end
    scenes:draw()
end
