extends Node3D
var district=0
var headlamp=SpotLight3D.new()
var signs=Node3D.new()
var groups={}
var sun=DirectionalLight3D.new()
var env=Environment.new()
var road=MeshInstance3D.new()
var tower_texture
var facade_shader=Shader.new()
var sky_mat=PanoramaSkyMaterial.new()

func texture(path):
	var im=Image.load_from_file("res://art/"+path+".jpg")
	im.generate_mipmaps()
	return ImageTexture.create_from_image(im)

func _ready():
	var image=Image.load_from_file("res://media/facade.jpg")
	image.generate_mipmaps()
	tower_texture=ImageTexture.create_from_image(image)
	# Scale vertical UVs by the instance height. Keep the floor pitch constant.
	facade_shader.code="""
shader_type spatial;
uniform sampler2D facade : source_color, repeat_enable, filter_linear_mipmap;
uniform vec3 tint : source_color;
uniform float lamps;
varying vec2 tile;
void vertex() {
	tile = vec2(UV.x, (UV.y - 1.0) * length(MODEL_MATRIX[1].xyz) / 19.2);
}
void fragment() {
	vec3 base = texture(facade,tile).rgb;
	float glass = smoothstep(0.005,0.055,base.b-base.r);
	float lit = smoothstep(0.025,0.16,base.r-base.b);
	ALBEDO = base*tint;
	ROUGHNESS = mix(0.8,0.18,glass);
	METALLIC = glass*0.52;
	EMISSION = base*lit*lamps;
}
"""
	var world=WorldEnvironment.new()
	add_child(world)
	world.environment=env
	env.background_mode=Environment.BG_SKY
	env.sky=Sky.new()
	sky_mat.panorama=texture("sky")
	env.sky.sky_material=sky_mat
	env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
	env.ambient_light_source=Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy=1.15
	env.fog_enabled=true
	env.fog_density=.0036
	env.fog_light_color=Color("dfbdad")
	add_child(sun)
	sun.rotation_degrees=Vector3(-22,-47,0)
	sun.light_color=Color("ffdeba")
	sun.light_energy=2.1
	sun.shadow_enabled=true
	sun.directional_shadow_max_distance=60
	add_child(road)
	add_child(signs)
	add_child(headlamp)
	headlamp.light_color=Color("dfedff")
	headlamp.light_energy=7
	headlamp.spot_range=54
	headlamp.spot_angle=32
	headlamp.spot_attenuation=1.1
	var m=ShaderMaterial.new()
	m.shader=Shader.new()
	m.shader.code="""
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D tar : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D grain : hint_normal, repeat_enable, filter_linear_mipmap_anisotropic;
uniform float wet;
void fragment() {
	vec3 base=texture(tar,UV).rgb;
	vec3 detail=texture(tar,UV*vec2(.31,.17)+.46).rgb;
	float puddle=smoothstep(.04,.31,detail.r)*wet;
	float lane=abs(fract((UV.x*6.0-1.0)*.25)-.5);
	float rut=1.0-smoothstep(.025,.115,abs(lane-.21));
	ALBEDO=base*(.89+.65*detail.r)*(1.0-.17*rut-.18*puddle);
	ROUGHNESS=mix(.72-.10*rut,.13,clamp(wet*.37+puddle*.63,0.,1.));
	METALLIC=.055+.19*puddle;
	NORMAL_MAP=texture(grain,UV).rgb;
	NORMAL_MAP_DEPTH=.52-.32*puddle;
	// Lamp pools follow the 32 m spacing of the overhead fixtures.
	float across=(abs(UV.x*6.0-9.0)-6.7)/3.3;
	float along=(mod(UV.y*5.5+16.0,32.0)-16.0)/7.0;
	float glow=max(0.0,1.0-across*across-along*along);
	EMISSION=vec3(1.,.75,.48)*glow*glow*wet*(.043+.21*base.r);
}
"""
	m.set_shader_parameter("tar",texture("paving"))
	m.set_shader_parameter("grain",texture("normal"))
	road.material_override=m

func center(s):
	return (18+district%6*2)*sin(s/92.0)+11*sin(s/55.0+district)+32*sin(s/174.0+district*.6)

func heading(s):
	return -atan((center(s+1)-center(s-1))*.5)

func point(s,lane=0.0,h=0.0):
	return Vector3(center(s),h,-s)+Vector3.RIGHT.rotated(Vector3.UP,heading(s))*lane

func piece(col,s,lane,h,w,y,d,lit=false):
	if not groups.has(col): groups[col]=[[],lit]
	var basis=Basis(Vector3.UP,heading(s)).scaled_local(Vector3(w,y,d))
	groups[col][0].append(Transform3D(basis,point(s,lane,h)))

func waterfront(z,side):
	# Tall pylons and paired stays, anchored on the barrier side of the deck.
	var span=posmod(z,144)
	if span==0:
		piece("c96b46",z,side*10,14,1.8,28,2.4)
		piece("fc673a",z,side*10,28.2,.46,.44,.46,true)
		if side==1:
			for height in [16,25]:
				piece("c96b46",z,0,height,20,1.6,2)
	elif span%12==0:
		var tower=z-span+(144 if span>72 else 0)
		var a=point(tower,side*10,24)
		var b=point(z,side*9.75,.4)
		var frame=Basis.looking_at(b-a,Vector3.UP).scaled_local(Vector3(.11,.11,a.distance_to(b)))
		if not groups.has("ebd5b9"): groups["ebd5b9"]=[[],false]
		groups["ebd5b9"][0].append(Transform3D(frame,(a+b)*.5))

func tunnel(z,side):
	piece("525964",z,side*10,4.4,1.1,9,5.4)
	piece("149da4",z,side*9.4,2.2,.12,.32,5.4,true)
	if side==1: piece("495260",z,0,9.1,22,.86,5.5)
	piece("fff2cb",z,side*5,8.52,.38,.18,4.6,true)
	if z%16==0: piece("344457",z,side*9.28,5,.31,7,.6)

func build(index,length):
	district=index
	for c in get_children():
		if c is MultiMeshInstance3D:
			remove_child(c)
			c.queue_free()
	groups.clear()
	var night=index%3==2
	headlamp.visible=night
	road.material_override.set_shader_parameter("wet",1.0 if night else .08)
	for sign_node in signs.get_children(): sign_node.queue_free()
	env.background_energy_multiplier=.18 if night else .76
	env.fog_density=.002 if night else .00145
	sun.rotation_degrees=Vector3(-37 if night else -29-index%4*6,-47+index%4*30,0)
	env.fog_light_color=Color("43516b") if night else Color("aebaca")
	sun.light_energy=.65 if night else 1.55
	sun.light_color=Color("9cbaf5") if night else Color("ffebd4")
	var rng=RandomNumberGenerator.new()
	rng.seed=341+index
	var st=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in range(-48,length+280,4):
		var bridge=index/3 in [0,3,7,9] and posmod(z,1152)<432
		var covered=not bridge and posmod(z+index*48,864)>=432 and posmod(z+index*48,864)<608
		if z%8==0:
			piece("30383d",z,0,-1.7,210,.5,11)
		for uv in [Vector2(0,0),Vector2(0,1),Vector2(1,1),Vector2(0,0),Vector2(1,1),Vector2(1,0)]:
			st.set_uv(Vector2(uv.x*3,(z+uv.y*4)/5.5))
			st.set_normal(Vector3.UP)
			st.add_vertex(point(z+uv.y*4,uv.x*18-9))
		if z%12==0:
			for lane in [-4,0,4]: piece("ede9d8",z,lane,.018,.14,.015,4)
		for side in [-1,1]:
			piece("ffb747",z,side*7.85,.02,.16,.012,4.4,true)
			piece("67717c",z,side*8.6,.41,.42,.82,4.6)
			if z%12==0: piece("fff4bf",z,side*8.35,.67,.06,.12,.48,true)
			if z%32==0:
				piece("243342",z,side*9.1,4,.18,8,.18)
				piece("334856",z,side*7.7,8,3,.14,.22)
				piece("ffe6ac",z,side*6.7,7.88,1.3,.12,.36,true)
			if bridge: waterfront(z,side)
			if covered: tunnel(z,side)
			if z%24==0:
				var floors=rng.randi_range(3,19)
				var lateral=side*rng.randf_range(24,43)
				if bridge: lateral+=side*44
				piece("29323b",z,lateral,floors*3.2+.22,16.3,.44,19.3)
				piece("465564",z,lateral,floors*3.2+1.23,7,2.1,9)
				if z%72==0:
					piece("2d3946",z,lateral,floors*3.2+5,.22,10,.22)
					piece("ff3020",z,lateral,floors*3.2+10,.36,.38,.36,true)
				piece(["c9d7e8","e7e2db","91b2c5"][rng.randi_range(0,2)],z,lateral,floors*1.6,16,floors*3.2,19)
				piece("29323b",z,lateral,1.56,16.3,3.12,19.3)
				if night:
					piece("ffc57a",z,lateral-side*8.2,2.88,.18,.16,17,true)
				if z%48==0:
					piece("233345",z,lateral-side*8.22,floors*1.6,.6,floors*3.2,1.1)
					piece("5bccda" if side<0 else "ff6433",z,lateral-side*8.55,floors*1.6,.08,floors*2.9,.26,true)
			if z%8==0:
				piece("757e85",z,side*8.54,1.12,.112,.87,.124)
				piece("939da4",z,side*8.51,1.36,.108,.13,8.94)
			if z%96==0 and abs(heading(z+18)-heading(z))>.045:
				for offset in [0,8,16]:
					var hand=signf(heading(z+18)-heading(z))
					if side!=hand: continue
					piece("19232a",z+offset,side*8.35,2.1,1.05,1.1,.12)
					for dy in [-1,1]:
						var mark=Basis(Vector3.UP,heading(z+offset))*Basis(Vector3.BACK,side*dy*.63)
						groups["ffb747"][0].append(Transform3D(mark.scaled_local(Vector3(.608,.16,.073)),point(z+offset-.105,side*8.35,2.1+dy*.169)))
		if z>0 and z%320==0:
			for side in [-1,1]: piece("7a8791",z,side*9.4,3.8,.29,7.6,.37)
			piece("7a8791",z,0,7.3,19,.47,.42)
			for side in [-1,1]:
				piece("165858",z,side*3.48,6.45,6.7,1.76,.18)
				var sign_node=Label3D.new()
				sign_node.position=point(z-.127,side*3.48,6.45)
				sign_node.rotation.y=heading(z)
				sign_node.text=("↑  PORT   "+str(index+1)) if side<0 else ("FINISH   "+str(length-z)+" m" if z<length else "EXIT  ↗")
				sign_node.font_size=64
				sign_node.pixel_size=.011
				sign_node.visibility_range_end=175
				signs.add_child(sign_node)
		if z%144==0 and not bridge and not covered:
			piece("495260",z,0,6.8,24,.82,6)
			for side in [-1,1]: piece("525964",z,10*side,3,1,6,5)
	for i in range(32):
		piece("eeeeee" if i%2 else "111111",length,i*.5-7.75,.026,.5,.02,1.25)
	st.generate_tangents()
	road.mesh=st.commit()
	var wall_map=texture("wall")
	for col in groups:
		var batch=groups[col]
		var material=StandardMaterial3D.new()
		material.albedo_color=Color(col)
		material.emission_enabled=batch[1]
		material.emission=Color(col)
		material.emission_energy_multiplier=1.05 if night else .37
		var mesh=BoxMesh.new()
		if col in ["67717c","495260","525964"]:
			material.albedo_texture=wall_map
			material.uv1_scale=Vector3(1,.54,1)
			material.roughness=.85
		if col in ["c9d7e8","e7e2db","91b2c5"]:
			var skin=ShaderMaterial.new()
			skin.shader=facade_shader
			skin.set_shader_parameter("facade",tower_texture)
			skin.set_shader_parameter("tint",Color(col))
			skin.set_shader_parameter("lamps",3.1 if night else .16)
			mesh.material=skin
		else:
			mesh.material=material
		var chunks={}
		for tr in batch[0]:
			var key=floori(tr.origin.z/160)
			if not chunks.has(key): chunks[key]=[]
			chunks[key].append(tr)
		for chunk in chunks.values():
			var node=MultiMeshInstance3D.new()
			var mm=MultiMesh.new()
			mm.transform_format=MultiMesh.TRANSFORM_3D
			mm.mesh=mesh
			mm.instance_count=chunk.size()
			for i in chunk.size(): mm.set_instance_transform(i,chunk[i])
			node.multimesh=mm
			node.visibility_range_end=300
			add_child(node)
