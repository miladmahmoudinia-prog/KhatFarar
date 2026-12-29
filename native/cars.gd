extends Node3D
var front_z=-1.24
var rear_z=1.20
var radius=.30
var track=.735
var roof=1.43
var npc=false
var installed=[]
var brake_lights=[]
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

func setup(id,color,kit=[0,0,0,0,0]):
	if current==id and installed==kit: return
	installed=kit.duplicate()
	sirens.clear()
	brake_lights.clear()
	current=id
	for item in get_children():
		remove_child(item)
		item.queue_free()
	axles.clear()
	chassis=Node3D.new()
	add_child(chassis)
	paint=mat(color,.56,.22)
	paint.clearcoat_enabled=true
	paint.clearcoat=.8
	brake_lamp=mat("ec0e22",.12,.18,true)
	if id==0:
		front_z=-1.24
		rear_z=1.20
		radius=.30
		track=.735
		roof=1.43
		hatch()
	else:
		read_body(id)
	fit_wheels(kit[0],kit[1])
	if kit[4]>0: paint.albedo_color=Color(["ffffff","c21823","1061ca","ffc600","eeeef1","242831"][kit[4]])

func read_body(id):
	var f=FileAccess.open("res://art/car%d%s.bin"%[id,"_traffic" if npc else ""],FileAccess.READ)
	front_z=f.get_float()
	rear_z=f.get_float()
	radius=f.get_float()
	track=f.get_float()
	roof=f.get_float()
	var glass=mat("182a3e",.66,.105)
	var materials=[paint,mat("202329",.22,.47),glass,brake_lamp,mat("c7ecff",.22,.18,true),mat("a6b0bd",.84,.22),mat("697582",.57,.14)]
	while f.get_position()<f.get_length():
		var which=f.get_32()
		var count=f.get_32()
		var length=f.get_32()
		var arrays=[]
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX]=f.get_buffer(count*12).to_vector3_array()
		arrays[Mesh.ARRAY_NORMAL]=f.get_buffer(count*12).to_vector3_array()
		arrays[Mesh.ARRAY_INDEX]=f.get_buffer(length*4).to_int32_array()
		var mesh=ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
		part(chassis,mesh,materials[which],Vector3.ZERO)

func hatch():
	var trim=mat("181c25")
	var glass=mat("142638",.54,.12)
	var white=mat("d3f1ff",.12,.14,true)
	shell([[-1.92,.56,.23,.55,.49],[-1.83,.737,.175,.633,.618],[-1.57,.806,.167,.729,.705],[-1.24,.836,.167,.806,.766],[-.91,.833,.159,.86,.769],[.1,.818,.153,.875,.761],[1.16,.842,.15,.954,.783],[1.58,.81,.161,.972,.729],[1.83,.734,.21,.949,.67],[1.91,.623,.239,.868,.58]],paint)
	shell([[-1.02,.746,.793,.87,.688],[-.58,.73,.836,1.185,.648],[-.264,.719,.841,1.367,.615],[.18,.721,.847,1.415,.625],[1.02,.709,.882,1.378,.604],[1.37,.694,.9,1.28,.577],[1.787,.68,.921,.968,.621]],glass)
	shell([[-.31,.642,1.315,1.368,.605],[.03,.658,1.374,1.426,.61],[.64,.654,1.38,1.439,.601],[1.17,.648,1.331,1.4,.616],[1.41,.626,1.269,1.34,.59]],paint)
	for side in [-1,1]:
		box(chassis,trim,Vector3(side*.824,.426,.012),Vector3(.028,.075,1.72))
		box(chassis,trim,Vector3(side*.716,1.115,.315),Vector3(.045,.49,.089)).rotation.z=side*.144
		box(chassis,paint,Vector3(side*.686,1.135,1.331),Vector3(.093,.52,.193)).rotation.x=-.69
		box(chassis,paint,Vector3(side*.851,.947,-.64),Vector3(.185,.11,.14))
		for z in [.157,1.02]:
			box(chassis,trim,Vector3(side*.802,.787,z),Vector3(.038,.031,.13))
		box(chassis,brake_lamp,Vector3(side*.644,.793,1.834),Vector3(.185,.226,.083)).rotation.y=side*.42
		box(chassis,white,Vector3(side*.555,.584,-1.827),Vector3(.336,.113,.11)).rotation.y=-side*.44
	box(chassis,trim,Vector3(0,.333,-1.9),Vector3(.825,.186,.07))
	box(chassis,trim,Vector3(0,.412,1.901),Vector3(1.235,.072,.054))
	box(chassis,mat("dce0df"),Vector3(0,.577,1.923),Vector3(.444,.112,.014))
	box(chassis,brake_lamp,Vector3(0,1.321,1.427),Vector3(.353,.034,.028))

func torus(parent,m,pos,inner,outer):
	var mesh=TorusMesh.new()
	mesh.inner_radius=inner
	mesh.outer_radius=outer
	mesh.rings=32
	mesh.ring_segments=10
	var o=part(parent,mesh,m,pos)
	o.rotation.z=PI/2
	return o

func fit_wheels(rim,tyre):
	var rubber=mat("111216",.04,.84)
	var alloy=mat(["a4abb4","dededd","927041","3e4148"][rim],.78,.23)
	var steel=mat("565b62",.69,.41)
	var r=radius
	var width=(.19 if current==0 else .265)+tyre*.014
	for z in [front_z,rear_z]:
		var axle=Node3D.new()
		add_child(axle)
		axle.position=Vector3(0,r,z)
		axles.append(axle)
		for side in [-1,1]:
			var x=track*side
			var face=x+side*width*.5
			disc(axle,rubber,Vector3(x,0,0),r*.974,width*.93)
			var bead=torus(axle,rubber,Vector3(x,0,0),r*.62,r)
			bead.scale.y=width/(r*.38)
			if not npc:
				for groove in range(3-tyre):
					torus(axle,mat("07080a"),Vector3(x+(groove-(2-tyre)*.5)*.045,0,0),r*.972,r*1.003)
			disc(axle,steel,Vector3(face,0,0),r*.59,.026)
			torus(axle,alloy,Vector3(face+side*.013,0,0),r*.63,r*.748)
			disc(axle,alloy,Vector3(face+side*.037,0,0),r*.175,.062)
			var spokes=[5,7,10,6][rim]
			for i in spokes:
				var a=TAU*i/spokes
				var at=Vector3(face+side*.032,cos(a)*r*.388,sin(a)*r*.388)
				box(axle,alloy,at,Vector3(.043,r*.636,[.055,.031,.022,.069][rim])).rotation.x=a+rim*.055
func animate(distance,turn,braking):
	wheels=fmod(wheels-distance/radius,TAU)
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
			var lamp=box(chassis,m,Vector3(side*.22,roof+.08,0),Vector3(.42,.12,.19))
			sirens.append(lamp)
	for i in sirens.size():
		sirens[i].visible=on
		sirens[i].material_override.emission_energy_multiplier=5 if (int(time*9)&1)==i else .05
