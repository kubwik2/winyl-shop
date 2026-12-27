import daftPunk from './assets/daft-punk-random-access-memories.jpg'
import tameImpala from './assets/tame-impala-currents.jpg'
import arcticMonkeys from './assets/arctic-monkeys-am.jpg'
import pinkFloyd from './assets/pink-floyd-the-dark-side-of-the-moon.jpg'

export const albums = [
  {
    id: 1,
    title: 'Random Access Memories',
    artist: 'Daft Punk',
    year: 2013,
    description: 'Francuski duet łączy elektronikę z funkiem i disco. Na płycie znajdziesz m.in. „Get Lucky”.',
    price: 109,
    stock: 5,
    cover: daftPunk,
    reviews: [
      { author: 'Marta', rating: 5, text: 'Najczęściej wracam do „Giorgio by Moroder”. Świetnie słychać każdy instrument.' },
    ],
  },
  {
    id: 2,
    title: 'Currents',
    artist: 'Tame Impala',
    featured: true,
    year: 2015,
    description: 'Psychodeliczny pop z wyrazistym basem i syntezatorami. Album otwiera „Let It Happen”.',
    price: 89,
    stock: 3,
    cover: tameImpala,
    reviews: [
      { author: 'Ola', rating: 5, text: 'Kupiłam dla „Let It Happen”, a teraz najczęściej słucham drugiej strony.' },
      { author: 'Michał', rating: 4, text: 'Bardzo dobry bas. Na moim egzemplarzu słychać kilka trzasków na początku.' },
    ],
  },
  {
    id: 3,
    title: 'AM',
    artist: 'Arctic Monkeys',
    year: 2013,
    description: 'Piąty album zespołu z Sheffield z utworami „Do I Wanna Know?” i „R U Mine?”.',
    price: 99,
    stock: 7,
    cover: arcticMonkeys,
  },
  {
    id: 4,
    title: 'The Dark Side of the Moon',
    artist: 'Pink Floyd',
    year: 1973,
    description: 'Album koncepcyjny Pink Floyd o upływie czasu, pieniądzach i presji codziennego życia.',
    price: 119,
    stock: 4,
    cover: pinkFloyd,
  },
]
