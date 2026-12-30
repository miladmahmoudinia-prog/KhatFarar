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

const COLORS=["ffffff","c21823","1061ca","ffc600","eeeef1","242831","ff520e","177550","732cc4","00bccc","b4b8be","64152d","bbff16","db8770","13315a","09090c"]
const BRAKES=["bc2016","ffcd21","2b7cff","202630","ff6008","a1ef00"]
var caliper
func repaint(color,kit):
	paint.albedo_color=Color(COLORS[kit[4]]) if kit[4] else color
	var finish=kit[5] if kit.size()>5 else 0
	paint.metallic=[.56,.84,.19,.38][finish]
	paint.roughness=[.22,.15,.78,.42][finish]
	paint.clearcoat_enabled=finish<2
	paint.clearcoat=[.8,1.0,0,.0][finish]
	caliper.albedo_color=Color(BRAKES[kit[6] if kit.size()>6 else 0])

func setup(id,color,kit=[0,0,0,0,0]):
	if current==id and installed.slice(0,2)==kit.slice(0,2):
		installed=kit.duplicate()
		repaint(color,kit)
		return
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
	caliper=mat("bc2016",.28,.27)
	read_body(id)
	contact()
	fit_wheels(kit[0],kit[1])
	repaint(color,kit)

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

func torus(parent,m,pos,inner,outer):
	var mesh=TorusMesh.new()
	mesh.inner_radius=inner
	mesh.outer_radius=outer
	mesh.rings=16 if npc else 32
	mesh.ring_segments=5 if npc else 10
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
			if npc:
				disc(axle,alloy,Vector3(face,0,0),r*.69,.028)
				disc(axle,steel,Vector3(face+side*.021,0,0),r*.46,.018)
				continue
			var bead=torus(axle,rubber,Vector3(x,0,0),r*.62,r)
			bead.scale.y=width/(r*.38)
			if not npc:
				for groove in range(3-tyre):
					torus(axle,mat("07080a"),Vector3(x+(groove-(2-tyre)*.5)*.045,0,0),r*.972,r*1.003)
			disc(axle,steel,Vector3(face,0,0),r*.59,.026)
			torus(axle,alloy,Vector3(face+side*.013,0,0),r*.63,r*.748)
			disc(axle,alloy,Vector3(face+side*.037,0,0),r*.175,.062)
			var bolt=mat("c5c6ce",.9,.26)
			for j in 5:
				var angle=TAU*j/5
				disc(axle,bolt,Vector3(face+side*.069,cos(angle)*r*.113,sin(angle)*r*.113),.007,.008)
			box(chassis,caliper,Vector3(face+side*.018,r,z+.39*r),Vector3(.023,.56*r,.17*r))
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
var beacon
func police(on,time):
	if on and sirens.is_empty():
		beacon=OmniLight3D.new()
		add_child(beacon)
		beacon.position=Vector3(0,roof+.35,0)
		beacon.omni_range=5.5
		beacon.light_energy=3.0
		for side in [-1,1]:
			var m=mat("ff1323" if side<0 else "127dff",.2,.22,true)
			var lamp=box(chassis,m,Vector3(side*.22,roof+.08,0),Vector3(.42,.12,.19))
			sirens.append(lamp)
	if is_instance_valid(beacon) and beacon.is_inside_tree():
		beacon.visible=on
		beacon.light_color=Color("147bff") if (int(time*9)&1) else Color("ff1630")
	for i in sirens.size():
		sirens[i].visible=on
		sirens[i].material_override.emission_energy_multiplier=5 if (int(time*9)&1)==i else .05

# Soft contact under the tyres even when dynamic shadows are disabled.
static var contact_material: StandardMaterial3D
func contact():
	if not contact_material:
		var texture=GradientTexture2D.new()
		texture.width=64
		texture.height=64
		texture.fill=GradientTexture2D.FILL_RADIAL
		texture.fill_from=Vector2(.5,.5)
		texture.fill_to=Vector2(1,.5)
		texture.gradient=Gradient.new()
		texture.gradient.offsets=PackedFloat32Array([0,.52,1])
		texture.gradient.colors=PackedColorArray([Color(0,0,0,.8),Color(0,0,0,.67),Color(0,0,0,0)])
		contact_material=StandardMaterial3D.new()
		contact_material.albedo_texture=texture
		contact_material.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
		contact_material.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	var plane=PlaneMesh.new()
	plane.size=Vector2(track*3.6,(rear_z-front_z)*2.1)
	var shadow=part(self,plane,contact_material,Vector3(0,.039,0))
	shadow.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
