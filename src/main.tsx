import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './styles/main.css'
import { advance, playIntro, uncover } from './intro'

/**
 * Application Entry Point. It is kept small so that the intro starts at once
 * and plays while the application arrives.
 */
playIntro()

import('./mount')
  .then(({ mount }) => {
    // Most of the download
    advance(0.6)
    mount()
  })
  .catch((error: unknown) => {
    // The readable snapshot of the page is still there
    uncover()
    throw error
  })
