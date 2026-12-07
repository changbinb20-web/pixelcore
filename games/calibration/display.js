// The compatibility view uses the same baked Pixelcore layers and controller.
export function makeCanvasView(canvas, width, height) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  let planes = [];
  function setLayers(layers) {
    planes = [...layers].sort((a,b) => b.z - a.z).map(layer => {
      const surface = document.createElement('canvas');
      surface.width = layer.width;
      surface.height = layer.height;
      const brush = surface.getContext('2d');
      const img = brush.createImageData(layer.width, layer.height);
      const { aux, albedo } = layer;
      for (let i = 0; i < aux.length; i += 4) {
        if (!aux[i]) continue;
        const nx = (aux[i+2]-128)/127, ny = (aux[i+3]-128)/127;
        const light = 0.94 - 0.34*nx - 0.46*ny + aux[i+1]/255;
        for (let c=0; c<3; c++) img.data[i+c] = albedo[i+c]*light;
        img.data[i+3] = 255;
      }
      brush.putImageData(img,0,0);
      return {surface, layer};
    });
  }
  function draw(sim) {
    const cam = sim.cam;
    ctx.fillStyle = '#7faaa9';
    ctx.fillRect(0,0,width,height);
    for (const {surface,layer} of planes) {
      ctx.drawImage(surface,Math.round(layer.x-cam.x*layer.parallax[0]),Math.round(layer.y-cam.y*layer.parallax[1]));
    }
    const hero = sim.ctl.anim;
    const x = Math.round(hero.x-cam.x), y = Math.round(hero.y-cam.y);
    const swing = hero.grounded && Math.abs(hero.vx)>2 ? Math.round(3*Math.sin(sim.ticks/4)) : 0;
    function rect(dx,dy,w,h,color) {ctx.fillStyle=color; ctx.fillRect(x+dx,y+dy,w,h);}
    rect(-5+swing,-8,4,8,'#24343b'); rect(1-swing,-8,4,8,'#334857');
    rect(-6+swing,-2,6,2,'#121c26'); rect(1-swing,-2,6,2,'#121c26');
    rect(-5,-16,10,9,'#edf0c6'); rect(-6,-13,3,7,'#b67a44');
    rect(3,-12,3,5,'#e4b783'); rect(-4,-22,8,7,'#d9a677');
    rect(-5,-24,10,5,'#e9aa43'); rect(-6,-21,12,2,'#ffcf65');
    rect(hero.vx<0?-4:1,-19,4,2,'#304853');
  }
  return {setLayers,draw};
}
