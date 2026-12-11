import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

if (typeof window !== 'undefined') {
  ScrollTrigger.config({
    ignoreMobileResize: true,
    limitCallbacks: true,
  })
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
