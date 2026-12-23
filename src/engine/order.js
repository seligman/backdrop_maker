// The added designs are spread through the gallery; the New filter shows them.
const newIds=new Set(addedDesigns.map(d=>d.id));
const sequence=('buddha magnet fullbloom maze caustics harbor flowribbons sconces lanterns marble midcentury twinkle woodgrain mandel agate library asanoha allcolors birch jelly bridgefog julia burningship ridges chladni honey clifford flame cracks rosette deepfield apollo domaincolor silk ford forest frost dragon harmonics synth hyperbolic canopy kelp facets knotwork galaxy kumiko blackhole lewitt coast lorenz comet maurer aurora meteors circuits miura moonscape molnar deco mudcloth canyon newton chart octagonal terraces pebbles koi pendulum bokeh quasicrystal icebergs rainwindow contours regatta lighthouse ringworld cubes ripples garden riso lavender rivers lunar saguaro coral sashiko lava schotter trails seigaiha peacock shippo dunes stainedglass nautilus stalks wind standardmap balloons supershape dandelion tidepool dots turing bamboo volcano eclipse wallgroup plaid wheat azulejo snowvillage orbits hilbert girih bifurcation wave collatz parquet curlsmoke fern gosper mosaic growth quilt harmonograph storm kente shibori lyapunov truchet nouveau bloom riley penrose sandpile kaleido sierpinski moire torusknot snow mondrian paper physarum strings sunflower phases tenprint prism chips glass smoke warp watercolor rings bauhaus lights weave brush solid').split(' ');
const catalog=Object.fromEntries([...designs,...moreDesigns,...newestDesigns,...addedDesigns].map(d=>[d.id,d]));
designs.splice(0,designs.length,...sequence.map(id=>catalog[id]));

const byId=Object.fromEntries(designs.map(d=>[d.id,d]));
function defaultState(d) {
  return {id:d.id,seed:d.seed,colors:[...palettes[d.palette]],values:Object.fromEntries(d.controls.map(c=>[c.id,c.init])),brightness:100,intensity:100,grain:d.grain,subdued:false,darkText:false};
}

