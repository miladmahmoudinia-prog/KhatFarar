extends Control
# District centres and preview routes in source-image coordinates.
const ROADS=[
	[130,298,180,285,225,309,293,315,351,356,412,375,470,386,492,400,518,444],
	[518,444,539,509,610,560,640,576,682,583,741,619],
	[741,619,790,635,853,644,893,636,930,606,968,599,994,589,1009,559,989,490,997,448],
	[997,448,989,480,1012,554,1022,596,1050,613,1100,612,1145,590,1214,578,1251,543,1321,516],
	[1321,516,1410,507,1460,486,1492,445,1512,341,1535,298,1590,233],
	[1590,233,1635,204,1570,187,1527,177,1426,191,1373,184,1300,155],
	[1300,155,1223,134,1153,128,1123,113,1092,89,1084,50,1066,97,1030,121],
	[1030,121,987,110,928,110,862,130,820,139,748,137,702,150],
	[702,150,681,171,648,213,608,243,551,268,495,272,447,277,402,292],
	[402,292,346,322,253,305,199,299,143,265,90,286,107,333,171,333,229,318,319,350,421,376,477,395,516,443,539,508,599,551,661,575,724,620]
]
const AQUA=Color("4ae8fa")
const GOLD=Color("ff9947")
const SILVER=Color("aac0ce")
const TYPES=["رقابت خیابانی","رکورد زمانی","فرار از پلیس"]
var race
static var map_texture
var window
var pins=[]
var trails=[]
var focus=0
var side=false
var cards=[]
var title
var detail
var payout
var record
var launch
var strip=[]
var phase=0.0

func setup(game):
	race=game
	size=get_viewport_rect().size
	mouse_filter=MOUSE_FILTER_IGNORE
	if map_texture==null:
		var im=Image.load_from_file("res://media/coast.jpg")
		im.generate_mipmaps()
		map_texture=ImageTexture.create_from_image(im)
	window=Rect2(366,54,size.x-366,size.y-112)
	game.button("بازگشت",19,15,134,game.home)
	game.label_at("خط فرار",167,14,177,64,32)
	title=game.label_at("",15,84,334,57,30,AQUA)
	strip.append(game.button("مسابقه",18,152,158,func(): switch(false)))
	strip.append(game.button("چالش",190,152,158,func(): switch(true)))
	for row in 3:
		var card=game.button("",18,232+row*70,330,func(): select_event(focus/3*3+row))
		card.add_theme_font_size_override("font_size",21)
		cards.append(card)
	detail=game.label_at("",10,440,345,40,20)
	payout=game.label_at("",10,478,345,42,23,GOLD)
	record=game.label_at("",10,517,345,36,19,SILVER)
	launch=game.button("شروع مسابقه",18,560,330,enter,true)
	game.label_at("نقشه شهر",size.x-245,4,228,48,25)
	game.label_at("مسابقه‌ها   %d / 30"%game.data.level,379,4,222,48,20,AQUA)
	game.label_at("چالش‌ها   %d / 30"%game.data.get("challenges",[]).size(),610,4,222,48,20,GOLD)
	game.label_at("برای انتخاب منطقه، نشان روی نقشه را لمس کن",380,size.y-55,size.x-380,48,20,SILVER)
	for d in 10:
		var path=PackedVector2Array()
		for j in range(0,ROADS[d].size(),2):
			path.append(window.position+window.size*Vector2(ROADS[d][j]/1774.0,ROADS[d][j+1]/887.0))
		trails.append(path)
		var pin=path[0]
		pins.append(pin)
		var hit=game.button("",pin.x-36,pin.y-34,72,func(): district(d))
		hit.size.y=68
		for state in ["normal","hover","pressed","focus"]:
			hit.add_theme_stylebox_override(state,StyleBoxEmpty.new())
		var label=game.label_at(game.TRACKS[d],pin.x-73,pin.y+30,146,34,18)
		label.mouse_filter=MOUSE_FILTER_IGNORE
	select_event(game.stage)

func district(d):
	select_event(clampi(race.data.level,3*d,3*d+2))

func switch(on):
	side=on
	select_event(focus)

func tint(b,on):
	b.add_theme_color_override("font_color",AQUA if on else Color("c8d3df"))
	var skin=b.get_theme_stylebox("normal").duplicate()
	skin.bg_color=Color("143746") if on else Color("16222f")
	skin.border_color=AQUA if on else Color("344453")
	skin.border_width_left=5 if on else 0
	b.add_theme_stylebox_override("normal",skin)
	b.add_theme_stylebox_override("focus",skin)

func select_event(n):
	focus=n
	var d=n/3
	title.text=race.TRACKS[d]+"   /   %02d"%(d+1)
	tint(strip[0],not side)
	tint(strip[1],side)
	for i in 3:
		var k=d*3+i
		var text=race.SIDE_NAMES[i] if side else TYPES[i]
		if side and i==2: text+=" با "+race.DRIVERS[d]
		var won=race.data.get("challenges",[]).has(k) if side else k<race.data.level
		var stamp="قفل" if k>race.data.level else ("برد" if won else "باز")
		cards[i].text="%02d    •    %s    •    %s"%[k+1,text,stamp]
		tint(cards[i],n==k)
	var best=race.data.get("side_times" if side else "times",{}).get(str(n),0)
	var first=not race.data.get("challenges",[]).has(n) if side else n>=race.data.level
	detail.text="%d متر    •    %s"%[1300+n*95,"شب" if n%3==2 else "روز"]
	payout.text="پاداش برد   %s سکه"%race.money(race.income(n)*(2 if first else 1))
	record.text="رکورد   %.2f ثانیه"%best if best else "رکوردی ثبت نشده"
	launch.disabled=n>race.data.level
	launch.text="قفل تا برد مرحله %d"%n if launch.disabled else ("مشاهده چالش" if side else "شروع مسابقه")
	phase=0
	queue_redraw()

func enter():
	if focus>race.data.level: return
	if side: race.side_start(focus)
	else:
		race.pick_event(focus)
		race.start()

func _process(dt):
	phase=fmod(phase+dt*.37,1.0)
	queue_redraw()

func _draw():
	draw_rect(Rect2(Vector2.ZERO,size),Color("09111c"))
	draw_texture_rect(map_texture,window,false,Color("c3d6e5"))
	draw_rect(Rect2(363,0,3,size.y),Color("274457"))
	var path=trails[focus/3]
	var unlocked=focus<=race.data.level
	var ink=AQUA if unlocked else GOLD
	draw_polyline(path,Color("03070cd9"),11,true)
	draw_polyline(path,ink,4,true)
	var segment=phase*(path.size()-1)
	var j=mini(path.size()-2,int(segment))
	var dot=path[j].lerp(path[j+1],segment-j)
	draw_circle(dot,9,Color("ffffff55"))
	draw_circle(dot,5,Color.WHITE)
	for d in 10:
		var pos=pins[d]
		var active=d==focus/3
		var closed=d*3>race.data.level
		var color=ink if active else (SILVER if closed else GOLD)
		if active:
			draw_circle(pos,37,Color(ink,.16))
			draw_arc(pos,33+2*sin(phase*TAU),0,TAU,50,color,2,true)
		draw_circle(pos,27,Color("071220"))
		draw_arc(pos,26,0,TAU,48,color,3,true)
		if closed:
			draw_arc(pos+Vector2(0,-3),7,PI,TAU,16,color,3,true)
			draw_rect(Rect2(pos-Vector2(10,4),Vector2(20,14)),color)
			draw_circle(pos+Vector2(0,2),2,Color.BLACK)
		else:
			draw_string(race.font,pos+Vector2(-24,7),"%02d"%(d+1),HORIZONTAL_ALIGNMENT_CENTER,48,20,color)
		for k in 3:
			var done=race.data.get("challenges",[]).has(d*3+k) if side else d*3+k<race.data.level
			draw_circle(pos+Vector2((k-1)*9,16),3,AQUA if done else Color("394657"))
