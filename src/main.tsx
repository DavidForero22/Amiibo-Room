import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './styles/main.css'
import { downloadApp } from './download'
import { advance, playIntro, uncover } from './intro'
import { eraseIfAsked, restoreIfAsked } from './storage'

/**
 * Application Entry Point. It is kept small so that the intro starts at once
 * and plays while the application arrives.
 */
eraseIfAsked()
restoreIfAsked()
playIntro()

/** The rest of the wait is for the first room. */
const APP_SHARE = 0.85

downloadApp((arrived) => advance(arrived * APP_SHARE))
  .then(() => import('./mount'))
  .then(({ mount }) => {
    advance(APP_SHARE)
    mount()
  })
  .catch((error: unknown) => {
    // The readable snapshot of the page is still there
    uncover()
    throw error
  })
