extends Control
var race
var nodes=[]
var focus=0
var info
var launch
var types=["رقابت خیابانی","رکورد زمانی","فرار از پلیس"]
func setup(game):
	race=game
	size=get_viewport_rect().size
	mouse_filter=MOUSE_FILTER_IGNORE
	var w=size.x
	game.label_at("نقشه مسابقات",w-384,15,350,55,34)
	game.button("بازگشت",34,16,155,game.home)
	game.label_at("%d / 30"%game.data.level,201,17,177,57,27,Color("5becff"))
	for chapter in 10:
		var row=chapter/5
		var col=chapter%5 if row==0 else 4-chapter%5
		var x=44+(w-88)*col/5.0
		var y=171+row*188+sin(chapter*1.72)*27
		var space=(w-88)/5.0
		game.label_at(game.TRACKS[chapter],x,y-64,space,47,22)
		for j in 3:
			var n=chapter*3+j
			var pos=Vector2(x+space*.5+(j-1)*67*(1 if row==0 else -1),y)
			nodes.append(pos)
			var b=game.button("%02d"%(n+1),pos.x-28,pos.y-28,56,func(): select(n),n<game.data.level,n>game.data.level)
			b.size.y=56
	info=game.label_at("",220,505,w-565,93,24)
	launch=game.button("ورود به مرحله",w-303,520,262,func(): race.pick_event(focus),true)
	game.button("چالش‌ها",34,520,165,race.challenges)
	select(game.stage)

func select(n):
	focus=n
	var best=race.data.get("times",{}).get(str(n),0)
	var record="   •   %.2f ثانیه"%best if best>0 else ""
	info.text="%s   •   %s   •   %d متر%s"%[race.TRACKS[n/3],types[n%3],1300+n*95,record]
	queue_redraw()

func _draw():
	draw_rect(Rect2(Vector2.ZERO,size),Color("060d16eb"))
	for j in 32:
		var start=Vector2(j*62-500,0)
		draw_line(start,start+Vector2(400,size.y),Color("92d7ee0c"),1)
	for i in range(1,nodes.size()):
		draw_line(nodes[i-1],nodes[i],Color("ff823f") if i<=race.data.level else Color("506477"),5,true)
	if nodes.size()>focus:
		draw_arc(nodes[focus],42,0,TAU,55,Color("60fafa"),4,true)
