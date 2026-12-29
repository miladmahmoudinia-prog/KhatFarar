extends Node3D
# length, half-width, roof height, bonnet end, roof end, tyre radius, belt height
const SHAPES=[
	[3.84,.83,1.43,-.54,1.16,.299,.86],
	[4.13,.862,1.39,-.60,.91,.312,.87],
	[4.49,.89,1.43,-.67,.82,.325,.92],
	[4.31,.91,1.32,-.53,.61,.337,.86],
	[4.71,.96,1.34,-.32,.81,.35,.9],
	[4.42,.97,1.28,-.45,.46,.352,.86],
	[4.55,.99,1.22,-.92,.34,.36,.83],
	[4.52,1.01,1.19,-1.03,.22,.366,.8],
	[4.67,1.02,1.15,-1.17,.16,.37,.79],
	[4.58,1.04,1.21,-.85,.32,.378,.87]
]
var axles=[]
var paint
var chassis
var wheels=0.0
var current=-1
var brake_lamp
var paint_color

func mat(col,metal=.25,rough=.34,light=false):
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(col)
	m.metallic=metal
	m.roughness=rough
	m.cull_mode=BaseMaterial3D.CULL_DISABLED
	m.emission_enabled=light
	m.emission=Color(col)
	return m

func part(parent,mesh,m,pos):
	var o=MeshInstance3D.new()
	o.mesh=mesh
	o.material_override=m
	parent.add_child(o)
	o.position=pos
	return o

func box(parent,m,pos,dims):
	var b=BoxMesh.new()
	b.size=dims
	return part(parent,b,m,pos)

func disc(parent,m,pos,r,depth):
	var b=CylinderMesh.new()
	b.radial_segments=24
	b.rings=1
	b.top_radius=r
	b.bottom_radius=r
	b.height=depth
	var o=part(parent,b,m,pos)
	o.rotation.z=PI/2
	return o

func shell(rows,m):
	var st=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var prev=[]
	for row in rows:
		var z=row[0]
		var w=row[1]
		var low=row[2]
		var hi=row[3]
		var top=row[4]
		var ring=[]
		for side in [-1,1]:
			var edge=[Vector3(w*.94*side,low,z),Vector3(w*side,low+(hi-low)*.27,z),Vector3(w*side,low+(hi-low)*.67,z),Vector3(top*side,hi-.032,z),Vector3(top*.8*side,hi,z)]
			if side==1: edge.reverse()
			ring.append_array(edge)
		if prev:
			for i in ring.size():
				var j=(i+1)%ring.size()
				for v in [prev[i],ring[i],prev[j],prev[j],ring[i],ring[j]]: st.add_vertex(v)
		if not prev or row==rows.back():
			for i in range(1,ring.size()-1):
				for v in [ring[0],ring[i],ring[i+1]]: st.add_vertex(v)
		prev=ring
	st.generate_normals(true)
	part(chassis,st.commit(),m,Vector3.ZERO)

func setup(id,color):
	if current==id: return
	current=id
	for item in get_children():
		remove_child(item)
		item.queue_free()
	axles.clear()
	chassis=Node3D.new()
	add_child(chassis)
	var p=SHAPES[id]
	var half=p[0]/2
	var w=p[1]
	var h=p[2]
	var front=p[3]
	var back=p[4]
	var r=p[5]
	var belt=p[6]
	paint=mat(color,.56,.22)
	paint.clearcoat_enabled=true
	paint.clearcoat=.8
	var glass=mat("122433",.55,.105)
	var black=mat("12161b",.14,.55)
	var chrome=mat("b6c4ce",.78,.23)
	var head=mat("d3faff",.1,.22,true)
	brake_lamp=mat("ec0e22",.12,.18,true)
	var nose=belt-.12-id*.018
	var tail=belt+.025
	var end=half*(.89 if id<2 else .67)
	var base=.19-id*.006
	shell([[-half,w*.78,base+.04,nose,w*.69],[-half+.14,w*.94,base,nose+.04,w*.83],[-half*.66,w,base,belt,w*.91],[front,w*.98,base,belt,w*.9],[.16,w*.97,base,belt,w*.87],[half*.61,w,base,tail+.038,w*.92],[half-.16,w*.99,base,tail,w*.94],[half,w*.88,base+.04,tail-.04,w*.84]],paint)
	shell([[front-.43,w*.86,belt-.08,belt+.015,w*.81],[front+.15,w*.82,belt-.04,h-.052,w*.70],[front+.35,w*.82,belt-.03,h,w*.69],[back,w*.83,belt-.02,h-.02,w*.72],[end,w*.88,belt-.02,tail+.04,w*.82]],glass)
	shell([[front+.11,w*.71,h-.082,h-.04,w*.67],[front+.36,w*.72,h-.03,h+.016,w*.65],[back,w*.73,h-.056,h+.002,w*.69],[back+.13,w*.74,h-.11,h-.055,w*.68]],paint)
	for side in [-1,1]:
		for z in [front+.23,back-.08]:
			box(chassis,paint,Vector3(side*w*.795,(h+belt)/2,z),Vector3(.063,h-belt,.092)).rotation.z=side*.19
		box(chassis,glass,Vector3(side*(w+.052),belt+.105,front-.07),Vector3(.21,.09,.16))
		box(chassis,chrome,Vector3(side*w*.979,belt-.117,.14),Vector3(.033,.035,.16))
		box(chassis,black,Vector3(side*w*.97,base+.05,0),Vector3(.076,.097,half*.89))
		box(chassis,head,Vector3(side*w*.585,nose-.068,-half-.005),Vector3(.37,.105-id*.006,.033))
		box(chassis,brake_lamp,Vector3(side*w*.619,tail-.149,half+.003),Vector3(.32+id*.025,.145-id*.01,.043))
		box(chassis,black,Vector3(side*w*.62,base+.135,half),Vector3(.19,.084,.085))
		if id>=6: box(chassis,black,Vector3(side*w*.992,belt-.22,.68),Vector3(.036,.235,.38)).rotation.x=-.25
	box(chassis,black,Vector3(0,nose-.237,-half),Vector3(w*.94,.184,.073))
	box(chassis,black,Vector3(0,base+.086,half),Vector3(w*1.52,.152,.04))
	box(chassis,chrome,Vector3(0,tail-.256,half+.021),Vector3(.411,.118,.031))
	if id>=5:
		for side in [-1,1]: box(chassis,black,Vector3(side*.54,tail+.085,half-.23),Vector3(.038,.25,.07))
		box(chassis,black,Vector3(0,tail+.22,half-.23),Vector3(1.86,.047,.21))
	for z in [-half*.643,half*.634]:
		var axle=Node3D.new()
		add_child(axle)
		axle.position=Vector3(0,r,z)
		axles.append(axle)
		for side in [-1,1]:
			disc(axle,black,Vector3(side*(w-.065),0,0),r,.21)
			disc(axle,chrome,Vector3(side*(w+.041),0,0),r*.736,.018)
			disc(axle,black,Vector3(side*(w+.053),0,0),r*.682,.015)
			for i in range(5+id%4):
				var angle=TAU*i/(5+id%4)
				box(axle,chrome,Vector3(side*(w+.067),0,0),Vector3(.024,.033,r*1.39)).rotation.x=angle

func animate(distance,turn,braking):
	wheels=fmod(wheels-distance/SHAPES[current][5],TAU)
	for a in axles: a.rotation.x=wheels
	axles[0].rotation.y=-turn*.2
	chassis.rotation.z=lerpf(chassis.rotation.z,-turn*.036,.18)
	chassis.rotation.x=lerpf(chassis.rotation.x,-.022 if braking else 0.0,.13)
	brake_lamp.emission_energy_multiplier=3.0 if braking else .66

var sirens=[]
func police(on,time):
	if on and sirens.is_empty():
		for side in [-1,1]:
			var m=mat("ff1323" if side<0 else "127dff",.2,.22,true)
			var lamp=box(chassis,m,Vector3(side*.22,SHAPES[current][2]+.08,0),Vector3(.42,.12,.19))
			sirens.append(lamp)
	for i in sirens.size():
		sirens[i].visible=on
		sirens[i].material_override.emission_energy_multiplier=5 if (int(time*9)&1)==i else .05
