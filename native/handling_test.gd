extends SceneTree

func _initialize(): call_deferred("test")

func test():
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	g.stage=2
	g.route()
	g.start()
	g.elapsed=1
	g.speed=31
	var police=g.rivals[0]
	police.v=30
	var old_lane=police.lane
	var max_jump=0.0
	for i in 300:
		var steer=1 if i%60<30 else -1
		g.simulate(1.0/60,steer,true,false,false)
		assert(police.car.visible and police.car.sirens[0].visible)
		max_jump=maxf(max_jump,absf(police.lane-old_lane))
		old_lane=police.lane
		if i==5: assert(g.turn>.7)
		if i==34: assert(g.turn<-.6)
	print("Maximum pursuit lane delta per frame: ",max_jump)
	assert(max_jump<.21)
	g.start()
	g.elapsed=1
	g.speed=42
	var bot=g.rivals[3]
	bot.lane=g.lane
	bot.s=g.s+4.0
	bot.v=20
	g.collision(bot,false)
	assert(g.damage and g.speed<42 and bot.v>20 and g.heat==0)
	g.start()
	bot.s=g.s
	bot.lane=g.lane+1.86
	g.lateral=6
	g.speed=42
	g.collision(bot,false)
	assert(g.kick<0 and g.speed>37)
	g.data.level=30
	g.data.cash=5000000
	g.garage(9)
	g.acquire(9)
	assert(g.data.car==0 and g.data.cash==5000000)
	g.data.challenges=range(26)
	g.acquire(9)
	assert(g.data.car==9 and g.data.cash==1200000)
	g.data.challenges=[]
	assert(g.unlocked(9))
	print("Steering, pursuit, impact and purchase checks passed")
	g.home()
	g.impact_audio.stop()
	await create_timer(.15).timeout
	quit()
