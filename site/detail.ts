import { $, el } from './common.ts'
import { COLOUR, LEVELS, MAP_LEVELS, type MapLevel } from './levels.ts'

// The pictures illustrate the spec. The last step is a review of the same model.
const stages = [
  {
    work: 'Choose a square that still needs a survey.',
    note: 'The map marks the block with a dashed outline. There’s no street to walk yet.',
  },
  {
    work: 'Survey 1 km² and check that all 16 blocks are playable.',
    note: 'The survey gives the stables their footprint and height. The windows are generic.',
    image: 'bare',
    alt: 'Plain brick walls with four rows of office windows and grass along the base',
  },
  {
    work: 'Match wall colours, roofs and ground surfaces. Note any gaps.',
    note: 'Stone trim breaks up the brickwork. Cobbles replace the strip of grass.',
    image: 'medium',
    alt: 'Brick walls with stone trim and a cobbled courtyard',
  },
  {
    work: 'Use a street photo to refine entrances, windows and paths.',
    note: 'The arched windows, projecting entrance and steep slate roof give the stables their shape.',
    image: 'high',
    alt: 'The stables with a slate roof, dormers and a projecting entrance',
  },
  {
    work: 'Match photos from two viewpoints and refine landmarks and street edges.',
    note: 'Look for recessed windows, carved stonework and shadows under the dormers.',
    image: 'built',
    alt: 'The old royal stables with carved sandstone arches, slate dormers and cobbles',
  },
  {
    work: 'Improve the worst thing left and have someone else check it. Do it again whenever you like.',
    note: 'Ultra is finished, but never perfect. Each checked improvement adds one to the count: Polished ×1, ×2, ×3 and on.',
    image: 'built',
    alt: 'A magnified view of the arched window on the same Ultra model for inspection',
  },
]

export function detailSlider() {
  const slider = $<HTMLInputElement>('#level-slider'),
    image = $<HTMLImageElement>('.scene img'),
    stops = $('.stops'),
    list = $('.stages'),
    buttons = MAP_LEVELS.map(l => {
      const { name, key } = LEVELS[l],
        onclick = () => select(l),
        stop = el('button', { type: 'button', textContent: name, onclick }),
        row = el('button', { type: 'button', onclick }, el('b', { textContent: name }), el('span', { textContent: stages[l].work }))
      row.style.setProperty('--swatch', COLOUR[key])
      list.append(el('li', {}, row))
      stops.append(stop)
      return [stop, row]
    })
  function select(l: MapLevel) {
    const stage = stages[l]
    slider.value = String(l)
    slider.setAttribute('aria-valuetext', LEVELS[l].name)
    slider.style.setProperty('--fill', (l / Number(slider.max)) * 100 + '%')
    buttons.forEach((pair, i) => pair.forEach(b => b.setAttribute('aria-pressed', String(i === l))))
    $('.survey-grid').hidden = l !== 0
    $('.inspection').hidden = l !== 5
    image.hidden = !stage.image
    if (stage.image) {
      image.src = './home/' + stage.image + '.webp'
      image.alt = stage.alt!
    }
    $('#example').textContent = stage.note
  }
  slider.oninput = () => select(slider.valueAsNumber as MapLevel)
  select(slider.valueAsNumber as MapLevel)

  // Keep the first page load light, but have the frames ready when someone starts dragging.
  const preload = new IntersectionObserver(
    entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      preload.disconnect()
      for (const stage of stages) {
        if (stage.image && stage.image !== 'built') new Image().src = './home/' + stage.image + '.webp'
      }
    },
    { rootMargin: '400px' },
  )
  preload.observe(slider)
  return select
}
