extends Node3D
const Car=preload("res://cars.gd")
const Port=preload("res://port.gd")
const MODELS=["پژو ۲۰۶","BMW M5 F90","Lamborghini Urus","Ferrari F40","Huracán EVO","Ferrari 488 Pista","McLaren Elva","Aventador","Ferrari SF90 XX","Veyron Super Sport"]
const CLASSES=["پژو ۲۰۶","بی‌ام‌و","لامبورگینی","فراری","لامبورگینی","فراری","مک‌لارن","لامبورگینی","فراری","بوگاتی"]
const PARTS=["رینگ","تایر","فرمان","توربو","رنگ","پرداخت","کالیپر","گیربکس","ترمز","تعلیق"]
const OPTIONS=[["پنج‌پره","هفت‌پره نقره‌ای","فورج برنز","گرافیت"],["شهری","اسپرت","نیمه‌اسلیک"],["استاندارد","فرمان اسپرت","فرمان پیست"],["استاندارد","توربو تک","توربو مسابقه"],["فابریک","قرمز","آبی","زرد","سفید","دودی","نارنجی","سبز یشمی","بنفش","فیروزه‌ای","نقره‌ای","زرشکی","لیمویی","رزگلد","سرمه‌ای","مشکی"],["براق","متالیک","مات","ساتن"],["قرمز","زرد","آبی","گرافیت","نارنجی","سبز"],["فابریک","ضرایب کوتاه","ضرایب بلند"],["فابریک","اسپرت","سرامیکی"],["فابریک","اسپرت","پیست"]]
const FEES=[[0,1600,3700,6200],[0,2600,7300],[0,2100,5400],[0,6100,17500],[0,1200,1200,1800,1500,2400,1900,2200,2700,3400,2100,2300,2700,3300,2400,2000],[0,3100,3800,2900],[0,800,850,900,1100,1100],[0,4800,7900],[0,3300,9400],[0,5100,14200]]
var bay=preload("res://bay.gd").new()
var part_id=0
var choice=0
var drag_delay=0.0
var driving_kit=[0,0,0,0,0]
const COST=[0,24000,61000,135000,265000,470000,790000,1350000,2250000,3800000]
const MEDALS=[0,0,2,4,6,9,12,16,21,26]
var lateral=0.0
var kick=0.0
var shake=0.0
var impact_audio=AudioStreamPlayer.new()
var tyre_audio=AudioStreamPlayer.new()
var road_audio=AudioStreamPlayer.new()
var race_rank=1
var attempt=0
const LOCK=[0,3,6,9,12,15,18,21,24,27]
const TOP=[168,188,211,235,257,280,308,335,369,407]
const ACCEL=[5.7,6.6,7.3,8.1,9.2,10.6,11.8,12.7,13.8,14.4]
const TUNE=["موتور","لاستیک","نیترو"]
const TRACKS=["اسکله","خروجی شرق","خاموشی","پل شمال","بزرگراه","محاصره","میان‌گذر","آخرین فرصت","تاج بندر","مهتاب"]
const COLORS=["c5d5db","1670b5","596780","d86723","273444","839298","f5ab25","ce1912","664bc0","124dba"]
const PACKS={"kf_15000":15000,"kf_60000":60000,"kf_180000":180000}
const PATH="user://career.cfg"
var data={"cash":0,"level":0,"owned":[0],"car":0,"tune":[0,0,0],"receipts":[]}
var port=Port.new()
var cam=Camera3D.new()
var player=Car.new()
var rivals=[]
var ui=CanvasLayer.new()
var screen="home"
var stage=0
var length_m=0
var s=0.0
var lane=0.0
var speed=0.0
var turn=0.0
var boosting=false
var rear_light=OmniLight3D.new()
var tank=1.0
var heat=0.0
var elapsed=0.0
var cooldown=0.0
var damage=false
var bonus_text=""
var touches={}
var hud
var pass_timer=0.0
var best_text=""
var notice
var service
var offer=0
var busy=false
var selected=0
var last_result=""
var font=SystemFont.new()
var rng=RandomNumberGenerator.new()

func _ready():
	var config=ConfigFile.new()
	if config.load(PATH)==OK: data.merge(config.get_value("save","career",{}),true)
	font.font_names=PackedStringArray(["Noto Sans Arabic","Tahoma","DejaVu Sans","sans-serif"])
	add_child(port)
	add_child(arches)
	add_child(bay)
	bay.hide()
	add_child(cam)
	add_child(ui)
	audio_setup()
	apply_options()
	cam.far=340
	cam.fov=57
	
	player.setup(0,Color(COLORS[0]))
	add_child(player)
	port.add_child(rear_light)
	rear_light.omni_range=3.25
	rear_light.omni_attenuation=1.35
	rear_light.visible=false
	for c in ["2c89ad","edca56","a7afbd","242a36","343b45"]:
		var car=Car.new()
		car.npc=true
		car.setup([1,2,3,0,2][rivals.size()],Color(c))
		add_child(car)
		rivals.append({"car":car,"s":0.0,"lane":0.0,"v":0.0})
	stage=mini(data.level,29)
	route()
	home()
	if Engine.has_singleton("KhatStore"):
		service=Engine.get_singleton("KhatStore")
		service.connect("delivery",delivery)
		service.connect("feedback",feedback)
		service.call("restore")

func persist():
	var cfg=ConfigFile.new()
	cfg.set_value("save","career",data)
	if cfg.save(PATH+".new")!=OK: return false
	return DirAccess.rename_absolute(ProjectSettings.globalize_path(PATH+".new"),ProjectSettings.globalize_path(PATH))==OK

func route():
	length_m=1300+stage*95
	port.build(stage,length_m)

func label_at(value,x,y,w,h,size=26,color=Color.WHITE):
	var l=Label.new()
	l.text=value
	l.position=Vector2(x,y)
	l.size=Vector2(w,h)
	l.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.add_theme_font_override("font",font)
	l.add_theme_font_size_override("font_size",size)
	l.add_theme_color_override("font_color",color)
	l.add_theme_constant_override("outline_size",5)
	ui.add_child(l)
	return l

func button(title,x,y,w,action,hot=false,locked=false):
	var b=Button.new()
	b.text=title
	b.position=Vector2(x,y)
	b.size=Vector2(w,62)
	b.add_theme_font_override("font",font)
	b.add_theme_font_size_override("font_size",23)
	for state in ["normal","hover","pressed","disabled","focus"]:
		var style=StyleBoxFlat.new()
		style.bg_color=Color("f16632") if hot else Color("223348")
		if state=="pressed": style.bg_color=Color("117e8a")
		if state=="disabled": style.bg_color=Color("202834")
		if state=="disabled": b.add_theme_color_override("font_disabled_color",Color("b1bfd0"))
		style.set_corner_radius_all(4)
		style.corner_radius_top_left=15
		style.corner_radius_bottom_right=15
		style.border_width_bottom=2
		style.border_color=Color("f7ad5d") if hot else Color("506071")
		if state=="hover": style.bg_color=Color("fd8036") if hot else Color("375064")
		if state=="normal": style.shadow_size=3
		b.add_theme_stylebox_override(state,style)
	b.disabled=locked
	b.pressed.connect(action)
	ui.add_child(b)
	return b

func clear(next):
	screen=next
	if next!="run": rear_light.hide()
	touches.clear()
	for node in ui.get_children():
		ui.remove_child(node)
		node.queue_free()
	notice=null

func panel(next,title):
	clear(next)
	var bg=TextureRect.new()
	var gradient=GradientTexture2D.new()
	gradient.gradient=Gradient.new()
	gradient.gradient.offsets=PackedFloat32Array([0,.73,1])
	gradient.gradient.colors=PackedColorArray([Color("080f18ff"),Color("08111bf8"),Color("080f1800")])
	bg.texture=gradient
	bg.mouse_filter=Control.MOUSE_FILTER_IGNORE
	bg.size=Vector2(586,get_viewport().get_visible_rect().size.y)
	ui.add_child(bg)
	for j in 3:
		var stripe=ColorRect.new()
		stripe.position=Vector2(31+j*16,31)
		stripe.rotation=.32
		stripe.size=Vector2(10,32)
		stripe.color=Color("ff743b") if j==0 else Color("ffffff") if j==1 else Color("4decff")
		stripe.mouse_filter=Control.MOUSE_FILTER_IGNORE
		ui.add_child(stripe)
	label_at(title,15,12,440,64,39)
	label_at("%s سکه"%money(data.cash),20,78,430,45,27,Color("ffc452"))
	notice=label_at("",8,572,454,60,19,Color("78ede6"))

func model(id):
	player.setup(id,Color(COLORS[id]),equipment(id))

func park(id):
	model(id)
	for bot in rivals: bot.car.hide()
	player.position=port.point(18)
	player.rotation.y=port.heading(18)
	player.animate(0,0,false)
	cam.position=player.to_global(Vector3(-4.4,1.5,5.6))
	cam.look_at(player.to_global(Vector3(-1.65,.85,-.8)))
	cam.fov=42

func equipment(id):
	var kit=data.get("kits",{}).get(str(id),[]).duplicate()
	while kit.size()<PARTS.size(): kit.append(0)
	return kit

func indoor(on):
	port.visible=not on
	bay.visible=on
	bay.bench.hide()
	player.show()
	port.env.fog_enabled=not on
	port.env.ambient_light_energy=.64 if on else 1.15
	if on:
		player.position=Vector3.ZERO
		player.rotation=Vector3.ZERO
		player.chassis.rotation=Vector3.ZERO

const SIDE_NAMES=["دوربین سرعت","دروازه‌های زمان","دوئل"]
const DRIVERS=["آذر","رعد","هاله","آرش","شبح","سایه","تندر","شاهین","باران","طوفان"]
var side_mode=false
var gate=0
var recorded=0
var deadline=0.0
var arches=Node3D.new()

func target_speed(): return 128+stage*5
func checkpoint_time(): return length_m*.25/(34.0+stage*1.1)

func challenges():
	stage_map(true)

func side_start(n):
	if n<0 or n>29 or n>data.level: return
	side_mode=true
	stage=n
	route()
	indoor(false)
	park(data.car)
	panel("brief",SIDE_NAMES[n%3])
	label_at(TRACKS[n/3]+"   •   "+str(length_m)+" متر",10,148,450,52)
	label_at(goal(),10,228,450,52,22,Color("65effa"))
	label_at(["میانگین سرعت در سه دوربین","هر دروازه زمان اضافه می‌دهد","قبل از رقیب به خط پایان برس"][n%3],10,282,450,48,22)
	button("شروع",24,374,422,start,true)
	button("بازگشت",24,457,422,challenges)

func mark_gates():
	for child in arches.get_children():
		arches.remove_child(child)
		child.queue_free()
	if not side_mode or stage%3==2: return
	for i in range(1,4):
		var pos=length_m*i*.25
		var frame=Node3D.new()
		arches.add_child(frame)
		frame.position=port.point(pos)
		frame.rotation.y=port.heading(pos)
		var bar=MeshInstance3D.new()
		var mesh=BoxMesh.new()
		mesh.size=Vector3(17,.18,.28)
		bar.mesh=mesh
		bar.position.y=5.1
		bar.material_override=player.mat("00e2ff" if stage%3==0 else "ff7020",.3,.25,true)
		frame.add_child(bar)
		var title=Label3D.new()
		title.text=("RADAR" if stage%3==0 else "TIME")+"  0"+str(i)
		title.position.y=5.8
		title.pixel_size=.012
		title.font_size=64
		title.outline_size=18
		frame.add_child(title)

func home():
	side_mode=false
	arches.hide()
	indoor(false)
	offer=0
	park(data.car)
	panel("home","گریز")
	label_at("%d / 30    %s"%[stage+1,TRACKS[stage/3]],12,125,446,54,30)
	label_at(goal()+"  •  %d متر"%length_m,8,183,454,48,21)
	button("شروع مسابقه",24,251,422,start,true)
	button("نقشه مراحل",24,329,202,stage_map)
	button("مرحله بعد",242,329,204,func(): choose(1),false,stage>=mini(29,data.level))
	button("گاراژ و ارتقا",24,407,202,func(): garage(data.car))
	button("چالش‌ها",242,407,204,challenges)
	button("خرید سکه",24,485,259,shop)
	button("تنظیمات",292,485,154,options)
	if data.level>=6: notice.text="برد در ۶ مسیر آخر با تغییر مسیر، جایزهٔ اضافه دارد"

func stage_map(is_side=false):
	clear("atlas")
	arches.hide()
	port.hide()
	bay.hide()
	player.hide()
	for bot in rivals: bot.car.hide()
	var atlas=preload("res://atlas.gd").new()
	ui.add_child(atlas)
	atlas.setup(self)
	if is_side: atlas.switch(true)

func pick_event(n):
	if n>data.level: return
	stage=n
	route()
	home()

func apply_options():
	var quality=data.get("quality",1)
	get_viewport().msaa_3d=[Viewport.MSAA_DISABLED,Viewport.MSAA_2X,Viewport.MSAA_4X][quality]
	port.sun.shadow_enabled=quality>0
	port.sun.directional_shadow_max_distance=[35,60,95][quality]
	Engine.max_fps=30 if quality==0 else 60
	engine_audio.stream_paused=not data.get("sound",true)

func cycle_quality():
	data.quality=(data.get("quality",1)+1)%3
	apply_options()
	persist()
	options()

func toggle_setting(key,default_value):
	data[key]=not data.get(key,default_value)
	apply_options()
	persist()
	options()

func options():
	panel("options","تنظیمات")
	button("گرافیک  •  "+["سبک","متعادل","بالا"][data.get("quality",1)],24,143,422,cycle_quality)
	button("صدای بازی  •  "+("روشن" if data.get("sound",true) else "خاموش"),24,220,422,func(): toggle_setting("sound",true))
	button("دوربین  •  "+("دور" if data.get("wide",false) else "نزدیک"),24,297,422,func(): toggle_setting("wide",false))
	button("سازندگان",24,374,422,credits)
	button("بازگشت",24,451,422,home)
	notice.text="حالت سبک برای گوشی‌های ضعیف‌تر، تا ۳۰ فریم"

func goal():
	if side_mode:
		return ["هدف  %d km/h"%target_speed(),"از هر سه دروازه رد شو","رقیب  •  "+DRIVERS[stage/3]][stage%3]
	if stage%3==1: return "کمتر از %d ثانیه"%limit()
	if stage%3==2: return "از پلیس فرار کن"
	return "اول شو"

func limit(): return ceili(length_m/(38.0+stage*1.14)+6) if not side_mode and stage%3==1 else 0

func choose(delta):
	stage=clampi(stage+delta,0,mini(29,data.level))
	route()
	home()

func unlocked(id):
	return data.owned.has(id) or (data.level>=LOCK[id] and data.get("challenges",[]).size()>=MEDALS[id])

func garage(id):
	selected=id
	orbit=-2.41
	park(id)
	indoor(true)
	panel("garage","نمایشگاه")
	button("‹",24,128,62,func(): garage(id-1),false,id==0)
	label_at(MODELS[id],88,128,294,60,24)
	button("›",384,128,62,func(): garage(id+1),false,id==9)
	label_at("%s   •   %d km/h"%[CLASSES[id],maximum(id)*3.6],10,195,450,50)
	var owned=data.owned.has(id)
	var locked=not unlocked(id)
	var title="قفل   •   %s سکه"%money(COST[id]) if locked else ("انتخاب" if owned else "خرید  •  %s سکه"%money(COST[id]))
	button("انتخاب شده" if data.car==id else title,24,248,422,func(): confirm_car(id),true,locked or data.car==id)
	button("کارگاه قطعات",24,325,201,func(): workshop(0),false,not owned)
	button("رنگ و بدنه",238,325,208,func(): workshop(4),false,not owned)
	button("ارتقای مشترک",24,399,201,performance_menu,false,not owned)
	button("تنظیم فنی",238,399,208,func(): workshop(7),false,not owned)
	button("بازگشت",24,487,202,home)
	button("خرید سکه",242,487,204,shop)
	notice.text="نیاز به %d برد اصلی و %d چالش"%[LOCK[id],MEDALS[id]] if locked else "برای چرخاندن خودرو روی آن بکش"

func performance_menu():
	panel("performance","ارتقای مشترک")
	load_catalogue()
	for i in 3:
		var n=data.tune[i]
		var desc="کامل" if n>=4 else ("برد مرحله %d"%(6*n+1) if data.level<6*n+1 else "%s سکه"%money(price(i)))
		thumbnail([3,1,7][i],Vector2(24,163+86*i),62)
		button("%s  %d/4   •   %s"%[TUNE[i],n,desc],94,163+86*i,352,func(): upgrade(i),false,n>=4 or data.level<6*n+1)
	button("بازگشت",24,466,422,func(): garage(selected))
	notice.text="این ارتقا برای همهٔ خودروهاست"

var catalogue=[]
func load_catalogue():
	if not catalogue.is_empty(): return
	for file in ["parts","tech"]: read_sheet(file)

func read_sheet(file):
	var sheet=Image.load_from_file("res://media/"+file+".jpg")
	var half=sheet.get_width()/2
	for i in 4:
		var photo=sheet.get_region(Rect2i(i%2*half+3,i/2*half+3,half-6,half-6))
		photo.generate_mipmaps()
		catalogue.append(ImageTexture.create_from_image(photo))

func thumbnail(index,pos,dim):
	var photo=TextureRect.new()
	photo.texture=catalogue[index]
	photo.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	photo.texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	photo.size=Vector2.ONE*dim
	photo.position=pos
	photo.mouse_filter=Control.MOUSE_FILTER_IGNORE
	ui.add_child(photo)

func category_tab(i,active):
	var tab=button("",14+i*89,130,85,func(): workshop(i),i==active)
	tab.size.y=119
	if i<4:
		var photo=TextureRect.new()
		photo.texture=catalogue[i]
		photo.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		photo.texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		photo.size=Vector2(77,77)
		photo.position=Vector2(4,4)
		photo.mouse_filter=Control.MOUSE_FILTER_IGNORE
		tab.add_child(photo)
	else:
		for j in 5:
			var swatch=ColorRect.new()
			swatch.color=Color(["bc2335","3077cd","ffcc31","eeeeea","131519"][j])
			swatch.position=Vector2(5+j*15,5)
			swatch.size=Vector2(15,76)
			swatch.mouse_filter=Control.MOUSE_FILTER_IGNORE
			tab.add_child(swatch)
	var caption=label_at(PARTS[i],14+i*89,209,85,38,19)
	caption.mouse_filter=Control.MOUSE_FILTER_IGNORE

func swatches(k):
	var colors=Car.COLORS.duplicate() if k==4 else Car.BRAKES.duplicate()
	if k==4: colors[0]=COLORS[selected]
	for j in colors.size():
		var tab=button("",27+j%8*52,198+j/8*36,47,func(): workshop(k,j))
		tab.size.y=31
		tab.add_theme_font_size_override("font_size",10)
		for state in ["normal","focus","hover","pressed"]:
			var skin=StyleBoxFlat.new()
			skin.bg_color=Color(colors[j])
			skin.set_corner_radius_all(5)
			skin.set_border_width_all(3 if j==choice else 1)
			skin.border_color=Color.WHITE if j==choice else Color("50627a")
			tab.add_theme_stylebox_override(state,skin)

func workshop(k,variant=-1,original=false):
	if not data.owned.has(selected): return
	part_id=k
	var kit=equipment(selected)
	choice=kit[k] if variant<0 else variant
	var fitted=kit[k]==choice
	var key="%d-%d-%d"%[selected,k,choice]
	var price_tag=0 if data.get("parts",[]).has(key) else FEES[k][choice]
	if not original: kit[k]=choice
	indoor(true)
	player.setup(selected,Color(COLORS[selected]),kit)
	if k in [2,3]: bay.display(k,choice)
	player.visible=not bay.bench.visible
	panel("parts","کارگاه" if k<4 else ("رنگ و بدنه" if k<7 else "تنظیم فنی"))
	if k<4:
		load_catalogue()
		for i in 5: category_tab(i,k)
	else:
		var first=4 if k<7 else 7
		for i in range(first,first+3):
			button(PARTS[i],18+146*(i-first),127,139,func(): workshop(i),i==k)
		if k in [4,6]: swatches(k)
		elif k>=7:
			load_catalogue()
			for i in 3:
				thumbnail(4+i,Vector2(57+146*i,196),61)
				var hit=button("",18+146*i,192,139,func(): workshop(i+7))
				hit.flat=true
				hit.add_theme_stylebox_override("hover",StyleBoxEmpty.new())
		else: label_at(MODELS[selected],20,202,430,54,23,Color("98c5d8"))
	if not fitted:
		button("نمایش تغییر" if original else "مقایسه با قبلی",get_viewport().get_visible_rect().size.x-245,24,219,func(): workshop(k,choice,not original))
	button("‹",24,269,63,func(): workshop(k,choice-1),false,choice==0)
	label_at(OPTIONS[k][choice],90,269,290,60,24)
	button("›",382,269,63,func(): workshop(k,choice+1),false,choice==OPTIONS[k].size()-1)
	var effect=["تغییر ظاهر رینگ","چسبندگی  +%d٪"%(choice*7),"پاسخ فرمان  +%d٪"%(choice*10),"شتاب زیر گاز  +%d٪"%(choice*6),"رنگ بدنه","پرداخت سطح","کالیپر ترمز",["انتقال قدرت استاندارد","شتاب بیشتر  •  سرعت نهایی کمتر","سرعت نهایی بیشتر  •  شتاب کمتر"][choice if k==7 else 0],"قدرت ترمز  +%d٪"%(choice*12),"پایداری پیچ  +%d٪"%(choice*8)][k]
	label_at(effect,10,332,450,55,22)
	var caption="نصب شده" if fitted else ("نصب رایگان" if price_tag==0 else "خرید و نصب  •  %s سکه"%money(price_tag))
	button(caption,24,398,422,install_part,true,fitted or original)
	button("بازگشت",24,481,202,func(): garage(selected))
	button("خرید سکه",242,481,204,shop)
	notice.text="قطعات فقط روی همین خودرو نصب می‌شوند"

func install_part():
	if screen!="parts" or not data.owned.has(selected) or equipment(selected)[part_id]==choice: return
	var key="%d-%d-%d"%[selected,part_id,choice]
	var before=data.duplicate(true)
	if not data.has("parts"): data.parts=[]
	if not data.has("kits"): data.kits={}
	if not data.parts.has(key):
		var fee=FEES[part_id][choice]
		if data.cash<fee:
			notice.text="%s سکه کم داری"%money(fee-data.cash)
			return
		data.cash-=fee
		data.parts.append(key)
	var kit=equipment(selected)
	kit[part_id]=choice
	data.kits[str(selected)]=kit
	if not persist():
		data=before
		notice.text="ذخیره انجام نشد"
		return
	workshop(part_id)

func confirm_car(id):
	if data.owned.has(id) or data.cash<COST[id]:
		acquire(id)
		return
	panel("confirm","تأیید خرید")
	label_at(MODELS[id]+"  •  "+CLASSES[id],10,150,450,54)
	label_at(money(COST[id])+" سکه",10,225,450,54)
	button("خرید و انتخاب",24,325,422,func(): acquire(id),true)
	button("انصراف",24,414,422,func(): garage(id))

func acquire(id):
	var before=data.duplicate(true)
	if not unlocked(id): return
	if not data.owned.has(id):
		if data.cash<COST[id]:
			notice.text="%s سکه کم داری"%money(COST[id]-data.cash)
			return
		data.cash-=COST[id]
		data.owned.append(id)
	data.car=id
	if not persist():
		data=before
		notice.text="انتخاب خودرو ذخیره نشد"
		return
	garage(id)

func price(i): return [2800,12500,42000,110000][data.tune[i]]*[100,60,75][i]/100

func upgrade(i):
	if data.tune[i]>=4 or data.level<6*data.tune[i]+1: return
	if data.cash<price(i):
		notice.text="برای ارتقا %d سکه کم داری"%(price(i)-data.cash)
		return
	var before=data.duplicate(true)
	data.cash-=price(i)
	data.tune[i]+=1
	if not persist():
		data=before
		notice.text="ارتقا ذخیره نشد"
		return
	if screen=="performance": performance_menu()
	else: garage(selected)

var pending_bonus=0
var reward_source=""
var reward_taken=false

func daily_bonus(): return 800+data.level*125
func daily_available(): return int(Time.get_unix_time_from_system())>=data.get("next_video",0)

func shop():
	indoor(false)
	park(data.car)
	panel("shop","فروشگاه بازار")
	var enabled=service!=null and service.call("canBuy")
	var y=125
	for sku in PACKS:
		button("%s سکه  •  قیمت در بازار"%money(PACKS[sku]),24,y,422,func(): pack_info(sku),true,busy or not enabled)
		y+=73
	var video=service!=null and service.call("canWatch")
	var desc="ویدیو  •  %s سکه هدیه"%money(daily_bonus()) if daily_available() else "جایزه امروز دریافت شد"
	button(desc if video else "ویدیو در این نسخه فعال نیست",24,346,422,func(): request("reward"),false,busy or not video or not daily_available())
	button("بازیابی خرید ناتمام",24,419,422,func(): request("restore"),false,busy or not enabled)
	button("بازگشت",24,492,422,home)
	if not enabled: notice.text="پرداخت در این نسخه فعال نیست"

func pack_info(sku):
	panel("checkout","تأیید بسته")
	label_at("%s سکه"%money(PACKS[sku]),12,151,446,65,35,Color("ffc452"))
	label_at("برای خرید ماشین، قطعات و ارتقا",10,225,450,46,22)
	label_at("قیمت نهایی در بازار نمایش داده می‌شود",10,274,450,46,20)
	button("ادامه در بازار",24,355,422,func(): request(sku),true)
	button("انصراف",24,439,422,shop)
	notice.text="خرید سکه قفل مراحل را باز نمی‌کند"

func request(sku):
	if busy or not service: return
	if sku=="reward":
		if not service.call("canWatch"): return
		if screen=="shop" and daily_available(): pending_bonus=daily_bonus()
		elif screen=="result" and offer>0: pending_bonus=offer
		else: return
		reward_source=screen
	elif not service.call("canBuy"): return
	busy=true
	notice.text="در حال اتصال…"
	if sku=="reward": service.call("watch")
	elif sku=="restore": service.call("restore")
	else: service.call("buy",sku)

func feedback(msg):
	busy=false
	pending_bonus=0
	reward_source=""
	if is_instance_valid(notice): notice.text=msg

func delivery(sku,token):
	var before=data.duplicate(true)
	var amount=0
	if sku=="reward":
		if pending_bonus<=0 or not busy or reward_source=="": return
		amount=pending_bonus
		if reward_source=="shop": data.next_video=int(Time.get_unix_time_from_system())+86400
		data.cash+=amount
		if not persist():
			data=before
			feedback("خطای ذخیره جایزه")
			return
		if reward_source=="result":
			reward_taken=true
			offer=0
	elif PACKS.has(sku) and not token.is_empty():
		if not data.receipts.has(token):
			data.receipts.append(token)
			amount=PACKS[sku]
			data.cash+=amount
		if not persist():
			data=before
			feedback("ذخیره نشد، خرید را بازیابی کن")
			return
		if service: service.call("consume",token)
		if pending_bonus>0: return
	else: return
	feedback("")
	if screen in ["shop","checkout"]: shop()
	elif screen=="home": home()
	elif screen=="garage": garage(selected)
	elif screen=="result": result()
	if is_instance_valid(notice):
		notice.text="%s سکه اضافه شد"%money(amount) if amount else "این خرید قبلاً ثبت شده"

func income(n): return 1700+210*n+44*n*n

func money(n):
	var value=str(int(n))
	var result=""
	while value.length()>3:
		result="٬"+value.right(3)+result
		value=value.left(-3)
	return value+result

func maximum(id):
	var gearbox=driving_kit[7] if screen=="run" and id==data.car else equipment(id)[7]
	return (TOP[id]/3.6+data.tune[0]*2.4)*[1.0,.965,1.06][gearbox]

func is_chase(): return not side_mode and stage%3==2

func start():
	reward_taken=false
	gate=0
	kick=0
	lateral=0
	shake=0
	race_rank=1
	attempt+=1
	recorded=0
	deadline=checkpoint_time()+5.0
	mark_gates()
	arches.show()
	indoor(false)
	driving_kit=equipment(data.car)
	model(data.car)
	offer=0
	s=0
	turn=0
	speed=0
	heat=0
	elapsed=-2.5
	cooldown=0
	pass_timer=0
	damage=false
	lane=-2
	tank=1
	boosting=false
	rng.seed=1234+stage
	for i in rivals.size():
		var bot=rivals[i]
		bot.passed=false
		bot.s=[0,6,6,116,227][i]
		bot.lane=[-6,2,6,2,-2][i]
		bot.v=0.0 if i<3 else 21.0
		bot.goal=bot.lane
		bot.trigger=.18+fmod(.18*i+.073*attempt+.11*stage,.41)
		bot.vx=0.0
		bot.impact=0.0
		bot.think=.19+i*.04
		bot.cruise=48.0+stage*1.90-i*.84+(1.6 if side_mode else 0)
		bot.power=5.65+stage*.32-i*.1
		if i>=3:
			bot.cruise=21.0+i-3
			bot.power=2.0
		if i==0 and is_chase():
			bot.s=-6.2
			bot.lane=1.0
			bot.goal=1.0
			bot.cruise=55.0+stage*1.95
			bot.power=7.6+stage*.35
		bot.car.position=port.point(bot.s,bot.lane)
		bot.car.rotation.y=port.heading(bot.s)
		bot.car.visible=i>=3 or (not side_mode and stage%3==0) or (i==0 and stage%3==2)
		if i==0: bot.car.police(is_chase(),0)
		if i==0: bot.car.paint.albedo_color=Color("102039") if is_chase() else Color("ff3610" if side_mode else "2c89ad")
	race_hud()
	camera_update(0)

func race_hud():
	clear("run")
	hud=preload("res://dash.gd").new()
	ui.add_child(hud)
	hud.setup(self)
	hud.refresh(goal())
	button("Ⅱ",14,12,85,pause_game)

func controls():
	var size=get_viewport().get_visible_rect().size
	var y=size.y-144
	return {"left":Rect2(4,y-15,165,155),"right":Rect2(169,y-15,165,155),"gas":Rect2(size.x-164,y-52,140,172),"stop":Rect2(size.x-316,y,136,120),"boost":Rect2(size.x-316,y-110,136,94)}

func _input(e):
	if (screen in ["garage","performance","confirm"] or (screen=="parts" and part_id>=4 and part_id!=6)) and (e is InputEventScreenDrag or (e is InputEventMouseMotion and e.button_mask&1)) and e.position.x>470:
		orbit+=e.relative.x*.008
		drag_delay=4.0
	if screen!="run": return
	if e is InputEventScreenTouch or e is InputEventScreenDrag:
		touches.erase(e.index)
		if e is InputEventScreenTouch and not e.pressed: return
		var pads=controls()
		for k in pads:
			if pads[k].has_point(e.position): touches[e.index]=k

func held(k,key):
	if k=="left" or k=="right":
		# Last pressed direction wins until released, including overlapping fingers.
		var values=touches.values()
		for j in range(values.size()-1,-1,-1):
			if values[j] in ["left","right"]: return values[j]==k
	return touches.values().has(k) or Input.is_key_pressed(key)

func pause_game():
	if screen!="run": return
	panel("paused","توقف")
	button("ادامه",24,190,422,race_hud,true)
	button("از اول",24,280,422,start)
	button("خانه",24,370,422,home)

func _notification(what):
	if what==NOTIFICATION_APPLICATION_PAUSED or what==NOTIFICATION_APPLICATION_FOCUS_OUT: pause_game()
	if what==NOTIFICATION_WM_GO_BACK_REQUEST:
		if busy and pending_bonus>0: return
		if screen=="run": pause_game()
		elif screen=="paused": race_hud()
		elif screen=="home": get_tree().quit()
		elif screen=="checkout": shop()
		elif screen=="brief": challenges()
		elif screen in ["parts","performance","confirm"]: garage(selected)
		else: home()

func _physics_process(dt):
	if screen!="run": return
	simulate(dt,float(held("right",KEY_RIGHT))-float(held("left",KEY_LEFT)),held("gas",KEY_UP),held("stop",KEY_DOWN),held("boost",KEY_SPACE))

func drive_bot(bot,i,dt,cop):
	var previous=bot.lane
	bot.think-=dt
	bot.impact=maxf(0,bot.impact-dt)
	var target=bot.cruise
	if cop:
		# Delayed pursuit. Neither position nor lateral velocity is copied from the player.
		if bot.think<=0:
			bot.think=.24
			bot.goal=clampf(lane+turn*.75,-6.7,6.7)
		var gap=s-bot.s
		target=clampf(speed+(gap-5.8)*.92+1.1,0,bot.cruise)
		if gap<4.2 or bot.impact>0: target=minf(target,maxf(0,speed-8))
	elif i<3:
		if bot.think<=0:
			bot.think=.24+i*.04
			var best=-INF
			for road in [-6,-2,2,6]:
				var score=85.0-abs(road-bot.lane)*2.6
				if abs(road-lane)<2.4 and abs(s-bot.s)<9: score-=85
				for other in rivals:
					if other==bot or not other.car.visible: continue
					var gap=other.s-bot.s
					if gap> -6 and gap<75 and abs(road-other.lane)<2.45:
						score-=80-gap
				if score>best:
					best=score
					bot.goal=road
		var bend=absf(port.heading(bot.s+38)-port.heading(bot.s))
		target*=1.0-minf(.14,bend*.35)
		if bot.s>length_m*.68 and bot.s<length_m*.81: target+=5.5
		if bot.s>length_m*bot.trigger and bot.s<length_m*(bot.trigger+.11):
			target+=8.0
	else:
		target=bot.cruise
	if i<3:
		for other in rivals:
			if other==bot or not other.car.visible: continue
			var gap=other.s-bot.s
			if gap>0 and gap<24 and absf(other.lane-bot.lane)<2.05:
				target=minf(target,other.v+maxf(0,gap-6)*.8)
	var acceleration=bot.power*(1.0-.4*pow(minf(bot.v/bot.cruise,1.0),2))
	if i<3 and not cop and target>bot.cruise+3: acceleration+=5.5
	var braking=bot.v>target+2
	bot.v=move_toward(bot.v,target,dt*(26 if braking else acceleration))
	var steer_limit=minf(7.5,bot.v*.46)
	var desired=clampf((bot.goal-bot.lane)*3.3,-steer_limit,steer_limit)
	bot.vx=move_toward(bot.vx,desired,dt*24)
	bot.lane=clampf(bot.lane+bot.vx*dt,-7,7)
	bot.s+=dt*bot.v
	bot.yaw=clampf((bot.lane-previous)/maxf(.01,dt*maxf(16,bot.v)),-.24,.24)
	bot.brake=braking

func collision(bot,cop):
	var dz=bot.s-s
	var dx=bot.lane-lane
	var width=player.track+bot.car.track+.39
	var length=(player.rear_z-player.front_z+bot.car.rear_z-bot.car.front_z)*.5+1.73
	if absf(dz)>=length or absf(dx)>=width: return
	var sign_z=1 if dz>=0 else -1
	var sign_x=1 if dx>=0 else -1
	var impact=0.0
	if length-absf(dz)<width-absf(dx):
		var overlap=length-absf(dz)
		s-=sign_z*overlap*.45
		bot.s+=sign_z*overlap*.55
		impact=maxf(0,(speed-bot.v)*sign_z)
		speed=maxf(0,speed-sign_z*impact*.56)
		bot.v=maxf(0,bot.v+sign_z*impact*.56)
	else:
		var overlap=width-absf(dx)
		lane=clampf(lane-sign_x*overlap*.5,-7.1,7.1)
		bot.lane=clampf(lane+sign_x*width,-7.1,7.1)
		lane=clampf(bot.lane-sign_x*width,-7.1,7.1)
		impact=maxf(0,(lateral-bot.vx)*sign_x)
		if bot.impact<=0:
			kick=-sign_x*minf(6,impact*.65)
			bot.vx+=sign_x*impact*.42
			speed=maxf(0,speed-impact*.38)
	if bot.impact<=0 and impact>1:
		if cop: heat=minf(1,heat+(.1 if speed<25 else .025))
		bot.impact=.75 if cop else .38
		crash(impact)

func crash(intensity):
	damage=true
	if cooldown>0: return
	cooldown=1.1
	shake=clampf(intensity*.007,.03,.19)
	if data.get("sound",true) and impact_audio.stream:
		impact_audio.volume_db=clampf(-18+intensity*.65,-17,-3)
		impact_audio.play()

func simulate(dt,steering,gas,brake,boost):
	elapsed+=dt
	if elapsed<0:
		hud.refresh(goal())
		return
	var drift=brake and abs(steering)>.4 and speed>21
	var response=30.0 if steering*turn<0 else (24.0 if steering==0 else 15.0)
	turn=lerpf(turn,steering,1-exp(-dt*(response+data.tune[1])*(1+driving_kit[2]*.10)))
	kick*=exp(-dt*6)
	shake*=exp(-dt*10)
	var nitro=boost and not brake and tank>0 and speed>16
	boosting=nitro
	gas=gas or nitro
	tank=clampf(tank+dt*(-.34/(1+data.tune[2]*.23) if nitro else (.22 if drift else .016)),0,1)
	var top=maximum(data.car)+(14 if nitro else 0)
	var force=(ACCEL[data.car]+data.tune[0]*.42)*(1+.06*driving_kit[3])*(1-.48*pow(speed/top,2))+(6 if nitro else 0)
	force*=[1.0,1.11,.96][driving_kit[7]]
	if brake: force=-10 if drift else -26*(1+.12*driving_kit[8])
	elif not gas: force=-1.6-.0014*speed*speed
	elif speed>top: force=-6
	speed=clampf(speed+force*dt,0,maxf(top,speed))
	var bend=(port.heading(s+2)-port.heading(s-2))*.25
	lateral=kick+(turn*(7.1+speed*.094+(3 if drift else 0))+bend*speed*speed*(.38-.043*data.tune[1])/(1+driving_kit[1]*.07+driving_kit[9]*.08))*minf(1,speed/6)
	lane+=dt*lateral
	if abs(lane)>7.1:
		if cooldown<=0:
			crash(absf(lateral)+speed*.13)
			kick=-signf(lane)*minf(7,absf(lateral)*.7)
			speed*=.92
		speed=maxf(0,speed-dt*14)
		lane=clampf(lane,-7.1,7.1)
	s+=speed*dt
	cooldown-=dt
	pass_timer-=dt
	var rank=1
	var chase=is_chase()
	for i in rivals.size():
		var bot=rivals[i]
		if not bot.car.visible: continue
		var cop=chase and i==0
		drive_bot(bot,i,dt,cop)
		if cop:
			bot.car.police(true,elapsed)
		else:
			if i>=3 and not bot.passed and s>=bot.s:
				bot.passed=true
				var gap=abs(lane-bot.lane)
				if speed>bot.v+6 and cooldown<=0 and gap>2.12 and gap<3.12:
					tank=minf(1.0,tank+.14)
					pass_timer=1.1
			if i>=3 and bot.s<s-12:
				bot.passed=false
				bot.s=s+245+rng.randf_range(0,57)
				bot.lane=-6+rng.randi_range(0,3)*4
				bot.goal=bot.lane
				bot.vx=0.0
		collision(bot,cop)
		if not cop and i<3 and bot.s>s: rank+=1
		bot.car.position=port.point(bot.s,bot.lane)
		bot.car.rotation.y=port.heading(bot.s)-bot.yaw
		bot.car.animate(dt*bot.v,bot.yaw*3,bot.brake)
	race_rank=rank
	if chase:
		var distance=s-rivals[0].s
		var pressure=clampf((9-distance)/8.0,0,1)
		heat=clampf(heat+dt*(pressure*(.25 if speed<22 else .057)-.04),0,1)
	camera_update(dt)
	player.animate(speed*dt,turn,brake)
	rear_light.visible=(boosting or brake) and data.get("quality",1)>0
	if rear_light.visible:
		rear_light.position=port.point(s-player.rear_z-1.42,lane,.46)
		rear_light.light_color=Color("2d99ff") if boosting else Color("ff1c0c")
		rear_light.light_energy=(4.5+.65*sin(49*elapsed)) if boosting else 2.9
	var status="رتبه %d از ۴"%rank
	if limit(): status="%.1f ثانیه"%(limit()-elapsed)
	if chase: status="پلیس %d متر • %d٪"%[abs(s-rivals[0].s),heat*100]
	if side_mode:
		if stage%3==1 and elapsed>=deadline:
			finish(false)
			return
		if stage%3!=2 and gate<3 and s>=(gate+1)*length_m*.25:
			gate+=1
			recorded+=roundi(speed*3.6)
			deadline+=checkpoint_time()
		match stage%3:
			0: status="%d / %d km/h"%[recorded/maxi(1,gate),target_speed()]
			1: status="%.1f ثانیه"%(deadline-elapsed)
			2: status="رتبه %d از ۲"%rank
	hud.refresh(status)
	if (limit() and elapsed>=limit()) or (chase and heat>=1): finish(false)
	elif s>=length_m:
		if side_mode and stage%3==0: finish(gate==3 and recorded>=3*target_speed())
		else: finish(rank==1)

func camera_update(dt):
	player.position=port.point(s,lane)
	port.headlamp.position=port.point(s+1.93,lane,.71)
	port.headlamp.look_at(port.point(s+14,lane+turn*1.9,-.6))
	player.rotation.y=port.heading(s)-turn*.115
	var wide=data.get("wide",false)
	var offset=(clampf(s-rivals[0].s+6,11.8,15.0) if is_chase() else (7.6 if wide else 5.85))
	var height=(offset*.43 if is_chase() else (2.85 if wide else 2.05))
	var pos=port.point(s-offset,lane*.92,height)+Vector3(sin(elapsed*123),cos(elapsed*91),0)*shake + Vector3.UP*minf(1,speed/50)*.012*sin(47*elapsed)
	cam.position=cam.position.lerp(pos,1-exp(-dt*17)) if dt else pos
	cam.look_at(port.point(s+(3 if is_chase() else 7),lane*.82,.79))
	var target_fov=(59 if is_chase() else 51)+speed*.108+(6 if boosting else 0)
	cam.fov=lerpf(cam.fov,target_fov,1-exp(-dt*8)) if dt else target_fov

func finish(win):
	if screen!="run": return
	var before=data.duplicate(true)
	best_text=""
	if win and elapsed>0:
		var time_key="side_times" if side_mode else "times"
		var times=data.get(time_key,{})
		if elapsed<times.get(str(stage),INF):
			times[str(stage)]=elapsed
			data[time_key]=times
			best_text="رکورد جدید  %.2f ثانیه"%elapsed
		else:
			best_text="زمان  %.2f   •   رکورد  %.2f"%[elapsed,times[str(stage)]]
	var first=win and not side_mode and stage==data.level
	var coins=income(stage) if win else (int(income(stage)*.18) if s>=length_m*.65 else 0)
	if first:
		data.level+=1
		coins+=income(stage)
	bonus_text=""
	if side_mode:
		var wins=data.get("challenges",[])
		if win and not wins.has(stage):
			wins.append(stage)
			data.challenges=wins
			coins+=income(stage)
			bonus_text="اولین برد چالش"
		if stage%3==0: best_text="میانگین  %d km/h   •   هدف  %d"%[recorded/maxi(1,gate),target_speed()]
	elif win and not first:
		var recent=data.get("recent",[])
		var touring=data.level>=6 and stage>=data.level-6 and not recent.has(stage)
		if touring:
			recent.push_front(stage)
			data.recent=recent.slice(0,3)
			coins+=income(data.level-1)
			bonus_text="تنوع مسیر"
		if not damage:
			coins+=income(stage)/2
			bonus_text+="  •  بدون برخورد" if touring else "بدون برخورد"
	if (not side_mode and stage%3==0) or (side_mode and stage%3==2):
		bonus_text="رتبه %d از %d"%( [race_rank,2 if side_mode else 4] )+("  •  "+bonus_text if bonus_text else "")
	data.cash+=coins
	offer=ceili(income(stage)*.5) if coins else 0
	last_result=("پیروز شدی" if win else "این بار نشد")+"   •   "+money(coins)+" سکه"
	if not persist():
		data=before
		offer=0
		last_result="نتیجه ذخیره نشد"
		best_text="فضای ذخیره گوشی را بررسی کن"
		bonus_text=""
	result()

func result():
	panel("result","پایان مسابقه")
	label_at(last_result,10,124,450,54)
	label_at(bonus_text,10,173,450,37,19,Color("79f6dc"))
	button("تلاش مجدد رایگان",24,216,422,start,true)
	if reward_taken:
		label_at("جایزه دریافت شد",24,295,422,62,24,Color("80f6d4"))
	elif offer and service and service.call("canWatch"):
		button("تماشای ویدیو  •  %d سکه بیشتر"%offer,24,295,422,func(): request("reward"),false,busy)
	if side_mode: button("چالش‌ها",24,373,422,challenges)
	elif stage<data.level and stage<29: button("مرحله بعد",24,373,422,func(): choose(1))
	button("خانه",24,452,201,home)
	button("نقشه مراحل",239,452,207,stage_map)
	notice.text=best_text
	if not side_mode and data.level in LOCK and unlocked(LOCK.find(data.level)) and not data.owned.has(LOCK.find(data.level)):
		notice.text="قابل خرید در نمایشگاه  •  "+MODELS[LOCK.find(data.level)]

var engine_audio=AudioStreamPlayer.new()
var orbit=0.0
func audio_setup():
	for item in [[engine_audio,"motor"],[road_audio,"wind"],[tyre_audio,"skid"],[impact_audio,"hit"]]:
		var source=AudioStreamOggVorbis.load_from_file("res://media/"+item[1]+".ogg")
		source.loop=item[1]!="hit"
		item[0].stream=source
		item[0].volume_db=-50
		add_child(item[0])

func mix_layer(channel,level,pitch,dt):
	if not channel.playing and level> -48: channel.play()
	channel.pitch_scale=lerpf(channel.pitch_scale,pitch,1-exp(-dt*17))
	channel.volume_db=lerpf(channel.volume_db,level,1-exp(-dt*14))
	if channel.volume_db< -48 and channel.playing: channel.stop()

func _process(dt):
	if screen in ["garage","performance","confirm","parts"]:
		drag_delay=maxf(0,drag_delay-dt)
		if drag_delay==0: orbit+=dt*.19
		var pivot=player.global_transform
		var view=Vector3(sin(orbit),0,cos(orbit))
		var shift=470.0/get_viewport().get_visible_rect().size.y
		var distance=6.9
		cam.position=pivot*Vector3(view.x*distance,1.67,view.z*distance)
		cam.look_at(pivot*(Vector3(-view.z,0,view.x)*shift*2.99+Vector3.UP*.72))
		if screen=="parts":
			if part_id<=1 or part_id==6:
				var target=Vector3(-player.track,player.radius,player.front_z)
				cam.position=target+Vector3(-1.51,.34,-.53)
				cam.look_at(target+Vector3(.14,0,-.46))
			elif bay.bench.visible:
				cam.position=Vector3(.0,1.17,1.81)
				cam.look_at(Vector3(-.52,1.08,0))
				bay.bench.rotation.y=sin(orbit*4)*.52
	if screen!="run" or not data.get("sound",true):
		for sound in [engine_audio,road_audio,tyre_audio,impact_audio]:
			if sound.playing: sound.stop()
		return
	var fraction=clampf(speed/maximum(data.car),0,.999)
	var gear=mini(5,int(fraction*6))
	var power=held("gas",KEY_UP) or boosting
	var braking=held("stop",KEY_DOWN)
	var rpm=.57+.40*minf(1,fraction*6)+.61*(fraction*6-gear)
	var tone=[1.11,.96,.91,1.14,1.18,1.07,1.03,1.12,1.16,.85][data.car]
	mix_layer(engine_audio,(-5 if power else -13)-int(braking)*4,rpm*tone*(1.06 if power else .96),dt)
	mix_layer(road_audio,lerpf(-51,-7,clampf(speed/69,0,1)),.76+speed*.006,dt)
	var slip=braking and speed>9 or abs(turn)>.86 and speed>57
	mix_layer(tyre_audio,(-11 if braking else -20) if slip else -55,.86+minf(speed/210,.37),dt)

func credits():
	panel("credits","سازندگان مدل‌ها")
	var scroll=ScrollContainer.new()
	scroll.position=Vector2(19,135)
	scroll.size=Vector2(433,344)
	scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	ui.add_child(scroll)
	var names=Label.new()
	names.custom_minimum_size.x=407
	names.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	names.text=FileAccess.get_file_as_string("res://credits.txt")
	scroll.add_child(names)
	button("بازگشت",24,497,422,home)
