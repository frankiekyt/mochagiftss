import hope from '../assets/christmas-derived/hope-gift.png'
import joy from '../assets/christmas-derived/joy-gift.png'
import warmth from '../assets/christmas-derived/warmth-gift.png'
import wish from '../assets/christmas-derived/wish-gift.png'
import wonder from '../assets/christmas-derived/wonder-gift.png'
import breathe from '../assets/christmas-derived/hope-play.png'
import stretch from '../assets/christmas-derived/joy-play.png'
import water from '../assets/christmas-derived/warmth-play.png'
import rest from '../assets/christmas-derived/wish-play.png'
import outside from '../assets/christmas-derived/wonder-play.png'
import background from '../../MochaGift Christmas Assets/Background/Cozy Winter Twilight Snowfall.png'
import fireplace from '../../MochaGift Christmas Assets/Background/Cozy Snowy Fireplace Christmas Scene.png'
import plum from '../../MochaGift Christmas Assets/Background/Soft Plum Snowfall Gradient.png'
import careStory from '../../MochaGift Christmas Assets/B. Pass/Mocha Gift_ Cozy Christmas Care Cards.png'
import frame from '../../MochaGift Christmas Assets/D. New Visuals/christmas-card-frame.png'
import wrapped from '../../MochaGift Christmas Assets/D. New Visuals/wrapped-gift.png'
const mocha = stretch
export { mocha, background, fireplace, plum, careStory, frame, wrapped }
export const gifts = [
 {id:'hope', name:'Hope', code:'HOPE', art:hope, actionArt:breathe, meaning:'A little light, even on darker days.', action:'Take a deep breath.', activity:'Someone took a moment to breathe.', magic:'Your little light is glowing.'},
 {id:'joy', name:'Joy', code:'JOY', art:joy, actionArt:stretch, meaning:'A little happiness for no particular reason.', action:'Stretch and wiggle.', activity:'Someone stretched and found a little joy.', magic:'The bells are dancing for you.'},
 {id:'warmth', name:'Warmth', code:'LOVE', art:warmth, actionArt:water, meaning:'A little reminder that someone cares.', action:'Drink some water.', activity:'Someone took a moment of care.', magic:'Your heart is glowing with warmth.'},
 {id:'wish', name:'Wish', code:'STAR', art:wish, actionArt:rest, meaning:'A little something to look forward to.', action:'Rest your eyes and make a wish.', activity:'Someone made a Christmas wish.', magic:'A little wish is sparkling.'},
 {id:'wonder', name:'Wonder', code:'PAWS', art:wonder, actionArt:outside, meaning:'A little magic in an ordinary day.', action:'Move or step outside.', activity:'Someone found a little wonder.', magic:'A little world is coming alive.'},
]
