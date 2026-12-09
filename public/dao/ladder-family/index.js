import {studies as originals} from '../ladder-family.js';
import {studies as spheres} from '../spheres.js';
import {studies as vortex} from '../vortex-lightning.js';
import {studies as gearsRays} from '../gears-and-rays.js';
import {studies as neural} from '../neural.js';
import {studies as harp} from '../harp.js';

const lists = new Map();
for (const study of [...originals, ...vortex, ...gearsRays, ...neural, ...harp, ...spheres]) {
  const group = spheres.includes(study) ? 'Axes, pyramids and spheres' : study.group;
  if (!lists.has(group)) {
    const heading = document.createElement('h2');
    heading.textContent = group;
    const list = document.createElement('ul');
    document.getElementById('family-groups').append(heading, list);
    lists.set(group, list);
  }
  const link = document.createElement('a');
  link.href = '/dao/' + study.id + '/';
  link.textContent = study.title;
  const item = document.createElement('li');
  item.append(link);
  lists.get(group).append(item);
}
