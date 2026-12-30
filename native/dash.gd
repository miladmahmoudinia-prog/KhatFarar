extends Control
var race
var message
var status
var remaining
var progress=0.0
var charge=1.0
var fraction=0.0
var gear=1
const ICE=Color("4decff")
const AMBER=Color("ff833c")
const DARK=Color("08131eec")

func setup(game):
	race=game
	mouse_filter=MOUSE_FILTER_IGNORE
	size=get_viewport_rect().size
	status=race.label_at("",105,9,231,58,23)
	remaining=race.label_at("",size.x*.5-145,8,290,38,21)
	message=race.label_at("",size.x*.5-235,103,470,73,40,Color("fff1bf"))

func refresh(state):
	progress=clampf(race.s/race.length_m,0,1)
	charge=race.tank
	status.text=state
	fraction=clampf(race.speed/race.maximum(race.data.car),0,1.15)
	gear=mini(6,1+int(6*fraction))
	remaining.text="%d متر تا پایان"%maxi(0,race.length_m-race.s)
	message.text=str(ceili(-race.elapsed)) if race.elapsed<0 else ("حرکت!" if race.elapsed<.65 else ("سبقت نزدیک  + نیترو" if race.pass_timer>0 else ""))
	queue_redraw()

func panel(p,d,c,cut=9):
	var a=Vector2(cut,0)
	var b=Vector2(0,cut)
	var x=Vector2(d.x,0)
	var y=Vector2(0,d.y)
	draw_colored_polygon(PackedVector2Array([p+a,p+x-a,p+x+b,p+d-b,p+d-a,p+y+a,p+y-b,p+b]),c)

func digits(p,t,n,c,width=122):
	draw_string(race.font,p-Vector2(width*.5,0),t,HORIZONTAL_ALIGNMENT_CENTER,width,n,c)

func pedal(center,gas,pressed):
	var d=Vector2(87,150) if gas else Vector2(115,86)
	var color=ICE if gas else Color("ff5348")
	draw_set_transform(center+Vector2(0,6 if pressed else 0),.09 if gas else -.05,Vector2.ONE*(.93 if pressed else 1.0))
	var p=-d*.5
	panel(p-Vector2(6,4),d+Vector2(12,16),Color("040912c0"),15)
	panel(p-Vector2(3,3),d+Vector2(6,7),color if pressed else Color("101921"),13)
	panel(p,d,Color("64707c"),11)
	panel(p+Vector2(1,1),d-Vector2(2,5),Color("f6fbff"),10)
	panel(p+Vector2(3,3),d-Vector2(6,9),Color("8793a1"),9)
	var span=int(d.x)-12
	for x in span:
		var shine=.53+.31*cos(5.4*x/span-.8)+.065*sin(x*2.7)
		var at=p+Vector2(x+6,10)
		draw_line(at,at+Vector2(0,d.y-22),Color(shine,shine+.035,shine+.062),1.2)
	for side in [-1,1]:
		for corner in [-1,1]:
			var bolt=Vector2(side*(d.x*.5-12),corner*(d.y*.5-14))
			draw_circle(bolt,4,Color("eaecee"))
			draw_circle(bolt,3,Color("303840"))
			draw_line(bolt-Vector2(2,1),bolt+Vector2(2,1),Color("9faebd"),1)
	for i in (7 if gas else 3):
		var y=(i-(3 if gas else 1))*16-2
		var length=d.x*.5-17
		for row in [2,0,-2]:
			draw_line(Vector2(-length,y+row),Vector2(length,y+row),[Color("111820"),Color("35414a"),Color("e0e6ea")][row/2 if row>=0 else 0],9,true)
		draw_line(Vector2(-length,y-2),Vector2(length,y-2),Color("0a1016"),7,true)
	draw_line(Vector2(-19,d.y*.5-13),Vector2(19,d.y*.5-13),color,5,true)
	draw_set_transform(Vector2.ZERO)

func gauges(center):
	draw_circle(center,103,DARK)
	draw_arc(center,100,0,TAU,90,Color("8da5b5"),2,true)
	var base=PI*.77
	var travel=PI*1.46
	var ratio=clampf(.09+minf(fraction*6,1)*.39+(fraction*6-gear+1)*.47,0,1)
	draw_arc(center,87,base,base+travel,64,Color("364852"),10,true)
	draw_arc(center,87,base,base+travel*ratio,64,ICE if ratio<.83 else AMBER,8,true)
	for j in 41:
		var dir=Vector2.from_angle(base+travel*j/40)
		draw_line(center+dir*(75 if j%5==0 else 83),center+dir*94,Color.WHITE if j<33 else Color("ff523c"),3 if j%5==0 else 1,true)
	var needle=Vector2.from_angle(base+travel*ratio)
	draw_line(center+needle*63,center+needle*98,AMBER,5,true)
	digits(center+Vector2(0,12),str(roundi(race.speed*3.6)),49,Color.WHITE)
	digits(center+Vector2(0,37),"KM/H",15,Color("b7c8d6"))
	digits(center+Vector2(0,-35),"D%d"%gear,21,AMBER)
	for i in 12:
		var a=PI*.28+i*.115
		draw_arc(center,78,a,a+.093,4,ICE if charge>(11-i)/12.0 else Color("304250"),7,true)
	digits(center+Vector2(0,62),"N₂O",14,ICE)

func _draw():
	var w=size.x
	panel(Vector2(102,10),Vector2(239,56),DARK)
	draw_rect(Rect2(107,19,4,37),AMBER)
	panel(Vector2(w*.5-180,7),Vector2(360,58),DARK)
	draw_rect(Rect2(w*.5-164,49,328,5),Color("465562"))
	draw_rect(Rect2(w*.5-164,49,328*progress,5),AMBER)
	draw_circle(Vector2(w*.5-164+328*progress,51),5,Color.WHITE)
	gauges(Vector2(w-130,121))
	var pads=race.controls()
	for action in ["left","right"]:
		var c=pads[action].get_center()
		var dir=-1 if action=="left" else 1
		var on=race.held(action,KEY_LEFT if dir<0 else KEY_RIGHT)
		draw_circle(c,53,Color("104e62db") if on else Color("040e1caa"))
		draw_arc(c,51,0,TAU,48,ICE if on else Color("b8cedacc"),3,true)
		for j in [-1,1]:
			draw_line(c+Vector2(12*dir,0),c+Vector2(-10*dir,j*23),Color.WHITE,8,true)
	pedal(pads.gas.get_center(),true,race.held("gas",KEY_UP))
	pedal(pads.stop.get_center(),false,race.held("stop",KEY_DOWN))
	var b=pads.boost.get_center()
	draw_circle(b,45,Color("064f72") if race.boosting else DARK)
	draw_arc(b,42,0,TAU,48,Color("304250"),5,true)
	draw_arc(b,42,-PI/2,-PI/2+TAU*charge,48,ICE,5,true)
	draw_colored_polygon(PackedVector2Array([b+Vector2(1,-26),b+Vector2(-16,4),b+Vector2(-3,4),b+Vector2(-8,26),b+Vector2(17,-6),b+Vector2(4,-6),b+Vector2(12,-26)]),ICE)
	if race.boosting:
		for i in 24:
			var dir=Vector2.from_angle(i*TAU/24)
			var radius=370+fmod(race.elapsed*750+i*37,300)
			draw_line(size*.5+dir*radius,size*.5+dir*(radius+76),Color("a7edff85"),2,true)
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
		if race.is_chase() and car==race.rivals[0]:
			pin=pin.clamp(Vector2(28,98),Vector2(178,238))
			if pin.distance_to(origin)<17: pin.y=origin.y+17
			draw_circle(pin,8,Color("ff263e") if int(race.elapsed*6)%2 else Color("337eff"))
			draw_circle(pin,4,Color.WHITE)
		elif Rect2(19,91,168,154).has_point(pin):
			draw_circle(pin,4,Color("ff6636"))
	var here=origin+Vector2.RIGHT*race.lane*.73
	draw_colored_polygon(PackedVector2Array([here+Vector2(0,-10),here+Vector2(-8,8),here+Vector2(0,5),here+Vector2(8,8)]),Color("00deff"))
