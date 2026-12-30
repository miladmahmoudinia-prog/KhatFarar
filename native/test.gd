extends SceneTree
func _initialize():
	call_deferred("test")

func test():
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	for q in 3:
		g.cycle_quality()
	assert(g.data.quality==1)
	g.stage_map()
	var atlas=g.ui.get_child(0)
	atlas.district(9)
	atlas.enter()
	assert(atlas.launch.disabled and g.stage==0)
	atlas.switch(true)
	atlas.select_event(0)
	assert(not atlas.launch.disabled)
	g.pick_event(1)
	assert(g.screen=="atlas" and g.stage==0)
	g.pick_event(0)
	assert(g.screen=="home")
	g.start()
	g.elapsed=2
	g.simulate(.016,0.0,false,false,true)
	assert(not g.boosting)
	g.speed=38
	g.simulate(.016,0.0,false,false,true)
	assert(g.boosting and g.speed>38)
	g.start()
	g.elapsed=2
	g.speed=38
	g.tank=.35
	g.rivals[3].s=.1
	g.rivals[3].lane=.55
	g.simulate(.016,0.0,true,false,false)
	assert(g.tank>.48 and g.pass_timer>0)
	g.simulate(.016,0.0,true,false,false)
	assert(g.tank<.5)
	g.home()
	for id in 10:
		g.garage(id)
		g._process(.02)
		assert(g.player.current==id and g.player.axles.size()==2)
	g.garage(0)
	g.data.cash=50000
	for k in 10:
		g.workshop(k,1)
		g._process(.03)
		assert(g.equipment(0)[k]==0)
		g.install_part()
		var funds=g.data.cash
		g.workshop(k,0)
		g.install_part()
		g.workshop(k,1)
		g.install_part()
		assert(g.equipment(0)[k]==1 and g.equipment(1)[k]==0 and g.data.cash==funds)
		g.workshop(k,0)
		g.install_part()
	g.garage(1)
	g.data.cash=8000
	g.acquire(1)
	assert(g.data.car==0 and g.data.cash==8000)
	g.data.cash=0
	g.shop()
	g.home()
	for n in 30:
		g.home()
		if n>0: g.choose(1)
		if n in [1,7,13,19]: g.upgrade(0)
		for id in range(9,0,-1):
			if g.unlocked(id) and g.data.cash>=g.COST[id] and g.data.car<id:
				g.acquire(id)
				break
		if n>=24:
			g.garage(g.data.car)
			for part in [3,7,9]:
				g.workshop(part,2)
				g.install_part()
		for side in [false,true]:
			if side: g.side_start(n)
			var won=false
			for nitro_speed in [28,40,18,53]:
				g.start()
				g.pause_game()
				g.race_hud()
				drive(g,nitro_speed)
				won=g.data.get("challenges",[]).has(n) if side else g.data.level>n
				print("Side " if side else "Race ",n+1," ",g.last_result," car ",g.data.car," cash ",g.data.cash," t ",snapped(g.elapsed,.1)," heat ",snapped(g.heat,.01)," rank ",g.race_rank)
				if won: break
			if not won:
				quit(1)
				return
			await process_frame
	assert(g.data.times.size()==30)
	assert(g.data.level==30 and g.data.challenges.size()==30)
	g.home()
	g.acquire(1)
	var old_cash=g.data.cash
	g.start()
	g.finish(true)
	assert(g.data.cash-old_cash==g.income(29)*2.5)
	old_cash=g.data.cash
	g.start()
	g.finish(true)
	assert(g.data.cash-old_cash==g.income(29)*1.5)
	var before=g.data.cash
	g.acquire(1)
	assert(g.data.cash==before)
	g.start()
	g.pause_game()
	g.delivery("kf_15000","one")
	g.start()
	g.pause_game()
	g.delivery("kf_15000","one")
	assert(g.screen=="paused")
	assert(g.data.cash==before+15000)
	g.shop()
	var initial=g.data.cash
	g.pending_bonus=g.daily_bonus()
	g.reward_source="shop"
	g.busy=true
	g.delivery("reward","")
	g.delivery("reward","")
	assert(g.data.cash==initial+g.daily_bonus() and not g.daily_available())
	g.garage(0)
	g.workshop(4,8)
	assert(g.player.paint.albedo_color.is_equal_approx(Color("732cc4")))
	g.workshop(4,8,true)
	assert(g.equipment(0)[4]==0 and g.player.paint.albedo_color.is_equal_approx(Color(g.COLORS[0])))
	g.workshop(5,2)
	assert(g.player.paint.roughness>.7)
	g.workshop(6,5)
	assert(g.player.caliper.albedo_color.is_equal_approx(Color("a1ef00")))
	g.workshop(7,2)
	var baseline=g.maximum(0)
	g.install_part()
	assert(g.maximum(0)>baseline)
	g.install_part()
	g.home()
	quit()

func drive(g,nitro_speed):
	var target=-2.0
	for i in 5400:
		var danger=[]
		for b in g.rivals:
			if b.car.visible and not (g.is_chase() and b==g.rivals[0]) and b.s>g.s-4 and b.s-g.s<7+maxf(0,g.speed-b.v)*1.32:
				danger.append(b.lane)
		var safe=[-6,-2,2,6].filter(func(l): return danger.all(func(x): return abs(x-l)>2.1))
		if not safe.is_empty() and not safe.has(target):
			safe.sort_custom(func(a,b): return abs(a-g.lane)<abs(b-g.lane))
			target=safe[0]
		g.simulate(1.0/60,clampf((target-g.lane-g.turn*.48)*2,-1,1),true,false,g.speed>nitro_speed)
		if g.screen=="result": break
