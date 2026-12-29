extends Control
var race
var message
var status
var remaining
var speed
var gear
var fuel
var progress=0.0
var charge=1.0

func setup(game):
	race=game
	mouse_filter=MOUSE_FILTER_IGNORE
	size=get_viewport_rect().size
	var w=size.x
	speed=race.label_at("0",w-230,4,125,72,54)
	gear=race.label_at("D1",w-105,8,84,38,24,Color("ff9856"))
	race.label_at("KM/H",w-105,43,84,27,17,Color("afbdcc"))
	status=race.label_at("",111,11,214,55,24)
	remaining=race.label_at("",w*.5-120,7,240,38,21)
	fuel=race.label_at("",w-240,81,220,36,19,Color("64efff"))
	message=race.label_at("",w*.5-235,103,470,73,43,Color("fff1bf"))

func refresh(state):
	progress=clampf(race.s/race.length_m,0,1)
	charge=race.tank
	status.text=state
	speed.text=str(roundi(race.speed*3.6))
	gear.text="D%d"%mini(6,1+int(6*race.speed/race.maximum(race.data.car)))
	remaining.text="%d متر تا پایان"%maxi(0,race.length_m-race.s)
	fuel.text="نیترو   %d٪"%roundi(charge*100)
	message.text=str(ceili(-race.elapsed)) if race.elapsed<0 else ("حرکت!" if race.elapsed<.65 else ("سبقت نزدیک  + نیترو" if race.pass_timer>0 else ""))
	queue_redraw()

func strip(x,y,w,h,t,color):
	draw_rect(Rect2(x,y,w,h),Color("404d5c"))
	draw_rect(Rect2(x,y,w*t,h),color)

func _draw():
	var w=size.x
	var ink=Color("08131fed")
	var orange=Color("ff743b")
	draw_rect(Rect2(110,14,214,53),ink)
	draw_rect(Rect2(110,14,5,53),orange)
	draw_rect(Rect2(w*.5-166,10,332,58),ink)
	strip(w*.5-151,50,302,6,progress,orange)
	draw_colored_polygon(PackedVector2Array([Vector2(w-258,0),Vector2(w,0),Vector2(w,120),Vector2(w-222,120)]),ink)
	strip(w-215,76,193,5,charge,Color("3bdfff"))
	if race.cooldown>.85:
		draw_rect(Rect2(Vector2.ZERO,size),Color(1,.12,.02,(race.cooldown-.85)*.65),false,24)
	draw_route()

func draw_route():
	var origin=Vector2(103,218)
	var port=race.port
	var heading=port.heading(race.s)
	var start=port.point(race.s)
	var path=PackedVector2Array()
	for distance in range(-20,161,6):
		var v=(port.point(race.s+distance)-start).rotated(Vector3.UP,-heading)
		if absf(v.x)>112 or Vector2(v.x,v.z).length()*.73>117: break
		path.append(origin+Vector2(v.x,v.z)*.73)
	draw_rect(Rect2(14,86,178,164),Color("08131fb5"))
	draw_polyline(path,Color("263849"),16,true)
	draw_polyline(path,Color("ccd9e2"),10,true)
	for car in race.rivals:
		if not car.car.visible: continue
		var point=(car.car.position-start).rotated(Vector3.UP,-heading)
		var pin=origin+Vector2(point.x,point.z)*.73
		if Rect2(19,91,168,154).has_point(pin):
			draw_circle(pin,4,Color("ff6636"))
	var here=origin+Vector2.RIGHT*race.lane*.73
	draw_colored_polygon(PackedVector2Array([here+Vector2(0,-10),here+Vector2(-8,8),here+Vector2(0,5),here+Vector2(8,8)]),Color("00deff"))
