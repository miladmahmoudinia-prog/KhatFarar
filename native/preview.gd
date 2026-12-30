extends SceneTree
func _initialize(): call_deferred("capture")

func capture():
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	for id in [0,3,7,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]:
		if id<10:
			g.garage(id)
			g.drag_delay=10.0
		elif id<12:
			g.data.owned.append(9)
			g.workshop(0 if id==10 else 3,2)
		elif id>=17:
			if id==17:
				g.garage(9)
				g.workshop(4,8)
			if id==18: g.workshop(7,1)
			if id==19:
				g.data.level=9
				g.challenges()
			if id==20: g.shop()
			if id==21: g.home()
			if id==22:
				g.data.level=14
				g.stage=11
				g.stage_map()
			if id==23:
				g.garage(9)
				g.performance_menu()
		else:
			g.stage=[0,2,4,6,8][id-12]
			g.route()
			g.data.car=[4,9,0,3,7][id-12]
			g.start()
			g.s=[91,376,185,69,82][id-12]
			g.elapsed=5
			g.speed=50
			for bot in g.rivals:
				bot.s+=g.s
				if bot.v==0: bot.v=49
			g.set_physics_process(false)
			g.simulate(.016,0.0,true,false,id==13)
			g.camera_update(0)
		for j in 4: await RenderingServer.frame_post_draw
		var img=root.get_texture().get_image()
		img.save_jpg("user://preview%d.jpg"%id,.92)
		img.resize(640,320,Image.INTERPOLATE_LANCZOS)
		print("KF_PREVIEW_",id," ",Marshalls.raw_to_base64(img.save_jpg_to_buffer(.73)))
	quit()
