<script>
  import { tweened } from 'svelte/motion';
  import { expoOut, expoIn } from 'svelte/easing';
  import { createEventDispatcher, onMount } from 'svelte';
  import { isCurrentPoemRead } from '$lib/store.js';

  const dispatch = createEventDispatcher(); 

  let { screenHeight, xCentrePx, yEndPx } = $props();

  const yHeadPx = tweened(0);
  const yTailPx = tweened(0);
  const piSecs = Math.PI * 1000;
  const piRemainderSecs = (Math.PI - 3) * 1000;

  let stopColour = $derived($isCurrentPoemRead ? 'gold' : '#BEEEFF');

  onMount(() => {
    yHeadPx.set(yEndPx, { duration: piSecs, easing: expoOut });
    setTimeout(async () => {
      await yTailPx.set(yEndPx, { duration: piSecs, easing: expoIn });
      dispatch('splat');
    }, piRemainderSecs);
  })

</script>
<defs>
  <linearGradient id="tail-gradient" gradientUnits="userSpaceOnUse"
    x1={ xCentrePx } x2={ xCentrePx } y1={ $yTailPx } y2={ $yHeadPx }>
    <stop offset="0%" stop-color="black"/>
    <stop offset="100%" stop-color={ stopColour } />
  </linearGradient>
</defs>
<line
  x1={ xCentrePx }
  x2={ xCentrePx }
  y1={ $yTailPx }
  y2={ $yHeadPx }
  stroke={ 'url(#tail-gradient)' } 
/>

<style>
  line {
    stroke-width: 1;
    stroke-linecap: round;
  }
</style>