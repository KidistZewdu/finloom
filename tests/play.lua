local Play = require("game.scenes.Play")

local function near(a,b) assert(math.abs(a-b)<0.0001, ("%f ~= %f"):format(a,b)) end
local function start(width)
    local stats={caught=0,bloomed=0,hearts=3,lost=0,done=0,stitches=0,points=0,clock=0,scroll=0,held=0,items={},used={},caughtAt={},where={}}
    local ctx={width=width,held=false}
    local scene
    local function x() return math.min(315, math.max(72,ctx.width*.24)) end
    function ctx.sea(t,duration,score,count,hearts,n,scroll,gap,hurt)
        assert(duration==60 and 0<=t and t<=60 and stats.clock<=t)
        assert(score==stats.points and count==stats.bloomed and hearts==stats.hearts)
        assert(n==stats.held and scroll>=stats.scroll and 30<=gap and gap<=183,table.concat({n,stats.held,scroll,stats.scroll,gap},", "))
        assert(type(hurt)=="boolean" and not stats.order)
        stats.order, stats.clock, stats.scroll, stats.gap, stats.hurt=1,t,scroll,gap,hurt
        stats.items={}
    end
    function ctx.item(id,kind,px,y)
        assert(stats.order==1 and not stats.used[id])
        assert(0<=kind and kind<=3 and px >= -35 and px<=ctx.width+35)
        if kind==0 then assert(math.abs(y-300)>=93 and math.abs(y-300)<=135) end
        stats.items[id]={kind,px,y}
    end
    function ctx.fish(px,gap,opening)
        assert(stats.order==1 and type(opening)=="boolean")
        stats.order=nil
        near(px,x());near(gap,stats.gap)
    end
    function ctx.fx(kind,id,col,px,y)
        if kind=="catch" then
            near(px,x())
            assert(col>=1 and col<=3 and not stats.used[id])
            stats.used[id]=true
            stats.caught=stats.caught+1
            stats.held=stats.held+1
            stats.caughtAt[id]={scroll=scene.scroll,y=y,col=col}
        elseif kind=="bloom" then
            assert(stats.used[id] and stats.caughtAt[id])
            near(y,stats.caughtAt[id].y);near(col,stats.caughtAt[id].col)
            near(px,x()+stats.caughtAt[id].scroll-scene.scroll)
            stats.caughtAt[id]=nil
            stats.bloomed=stats.bloomed+1
        elseif kind=="seal" then
            near(px,x());near(y,300)
            assert(id>0 and id==stats.held and col==150*id-50 and not next(stats.caughtAt))
            stats.points=stats.points+col
            stats.stitches=stats.stitches+1
            stats.held=0
        elseif kind=="hit" then
            assert(col==0 and not stats.used[id] and px>=x() and px<=x()+24)
            stats.used[id]=true
            stats.hearts=stats.hearts-1
            stats.lost=stats.lost+stats.held
            stats.held=0
            stats.caughtAt={}
        else error(kind) end
    end
    function ctx.done(won,score,banked)
        stats.done=stats.done+1
        assert(stats.done==1 and stats.held==0 and score==stats.points and banked==stats.bloomed)
        assert(won==(stats.hearts>0))
        stats.won=won
    end
    scene=Play.new(ctx)
    scene:draw()
    function stats.tick(dt,held)
        ctx.held=held
        scene:update(dt);scene:draw()
    end
    return stats,ctx
end

for _,width in ipairs({300,640,1280,1600}) do
    local a=start(width)
    near(a.gap,30);a.tick(.17,true);near(a.gap,106.5);a.tick(.17,true);near(a.gap,183)
    a.tick(1.09,true);assert(a.held==1 and a.points==0)
    a.tick(.21,false);assert(a.held==1)
    a.tick(.02,false);assert(a.held==0 and a.points==100)
    a.tick(.46,true);a.tick(.23,false);assert(a.points==200 and a.stitches==2)
    a.tick(1.3,false);assert(a.hearts==3)
    local b=start(width)
    b.tick(2.1,true); b.tick(.23,false)
    assert(b.points==250 and b.bloomed==2 and b.held==0)
    local c=start(width)
    c.tick(3.38,true);assert(c.held==0 and c.hearts==2 and c.hurt and c.lost==2)
    near(c.gap,30);c.tick(.55,true);near(c.gap,30);c.tick(.8,true);near(c.gap,183)
    c.tick(61,true);assert(c.done==1 and not c.won and c.hearts==0 and c.points==0 and c.lost==7)
    c.tick(200,false);assert(c.done==1 and not c.won and c.hearts==0)
    local d=start(width)
    d.tick(30,false);assert(d.hearts==3)
    d.tick(40,false);assert(d.hearts==3 and d.done==1 and d.points==0 and d.won)
    d.tick(50,true);assert(d.done==1)
    near(d.clock,60)
    print('Idle, scoring, recovery, loss, elapsed time passed at width',width)
end

-- A simple player reacts only to visible urchins. Close 0.47s ahead and
-- reopen 0.10s after one passes. Every seed should be available.
for i,width in ipairs({300,482,720,1600,360}) do
    local a,ctx=start(width)
    local dt=({1/60,1/45,1/24,1/30,1/15})[i]
    while a.done==0 do
        local size=math.min(1,math.max(.63,ctx.width/720))
        local speed=(174+a.clock)*size
        local x=math.min(315,math.max(72,ctx.width*.24))
        local hold=true
        for _,item in pairs(a.items) do
            local warning=(item[2]-x)/speed
            if item[1]==0 and warning>-.10 and warning<.47 then hold=false end
        end
        if i==5 then ctx.width=math.floor(950+650*math.sin(a.clock*2.1)) end
        a.tick(dt,hold)
    end
    print('Visual input',width,dt,a.bloomed,a.points,a.stitches,a.hearts)
    assert(a.done==1 and a.won and a.points==6450 and a.bloomed==50 and a.stitches==21 and a.hearts==3)
    near(a.gap,30);near(a.clock,60)
    a.tick(5,true);assert(a.done==1)
end
print('All Finloom checks passed')
