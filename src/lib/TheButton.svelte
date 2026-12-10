<script>
  import { goto } from '$app/navigation';
  import { tweened } from 'svelte/motion';
  import { untrack } from 'svelte';
  import { circOut, elasticOut, elasticIn, elasticInOut, quartIn, cubicOut } from 'svelte/easing';
  import { poemMetadata, percentRead, isFin, isMooning, isTyping, isCurrentPoemRead,
    isGerminating, isBreaking } from '$lib/store.js';

  let { x, y, r, animateIn, animateOut } = $props();

  const maxDiagonal = untrack(() => Math.hypot(x, y));
  const id = $poemMetadata.sefirahId;

  let circumference = $derived(Math.round(2 * Math.PI * r));
  let readOffset = $derived(Math.round(circumference * (1 - $percentRead)));

  const btnRadius = tweened(0, {
    duration: Math.PI * 1000,
    easing: circOut
  });

  $effect(async () => { if (animateIn) btnRadius.set(r) });

  const glowRadius = tweened(0, {
    duration: Math.PI * 1000,
    easing: elasticOut
  });

  $effect(async () => { 
    while ($isTyping || $isBreaking) {
      await glowRadius.set(r * 1.5, { duration: 1570, easing: elasticOut });
      await glowRadius.set(r * 1.3, { duration: 1570, easing: elasticIn });
    }
    if ($isGerminating || $isFin) glowRadius.set(0, { duration: 3141, easing: cubicOut });
  });

  $effect(async () => {
    if (animateOut) {
      const duration = 314;
      glowRadius.set(maxDiagonal * 5, { duration, easing: quartIn });
      await btnRadius.set(maxDiagonal, { duration, easing: quartIn });
      goto('/');
    }
  });

</script>

<defs>
  <radialGradient id="glow-grad-{id}">
    <stop offset="0%" stop-color="gold" stop-opacity="0.8"/>
    <stop offset="50%" stop-color="gold" stop-opacity="0.4"/>
    <stop offset="100%" stop-color="gold" stop-opacity="0"/>
  </radialGradient>
</defs>

<g>
  <circle class="sun" cx={x} cy={y} r={ $glowRadius } fill="url(#glow-grad-{id})" />
  <circle class="btn" class:cool={ animateIn && $isCurrentPoemRead } class:show={ animateIn && !$isFin }
    cx={x} cy={y} r={ $btnRadius } transform-origin="{x}px {y}px" />
  <circle class="progress" class:grey={ $isFin }
    cx={x} cy={y} r={ $btnRadius } fill="none" transform={`rotate(-90 ${x} ${y})`} 
    stroke-dasharray={ circumference } stroke-dashoffset={ readOffset } />
  {#if $isMooning}
    <text x={x} y={y + 2} >{id}</text>
  {/if}
</g>

<style>
  circle.sun {
    stroke: none;
    pointer-events: none;
  }

  circle.btn {
    stroke-width: 0;
    stroke: none;
  }

  circle.btn.show {
    stroke-width: 2;
    stroke: var(--moon-glow-stroke);
  }

  circle.btn.show.cool {
    animation: coolDown 3.14s ease-in forwards;
  }

  @keyframes coolDown {
    0%   { 
      stroke: gold; 
    }
    100% { 
      stroke: var(--moon-glow-stroke);
    }
  }

  text {
    text-anchor: middle;
    alignment-baseline: middle;
    fill: gold;
    font-family: "Rubik", sans-serif;
    font-size: 6dvh;
    z-index: 2;
    pointer-events: none;
  }

  circle.progress {
    stroke-width: 2;
    stroke: gold;
    stroke-linecap: butt;
    stroke-opacity: 1;
    transition: stroke-dashoffset 50ms linear;
  }

  circle.progress.grey {
    animation: greyOut 3.14s ease-out forwards;
  }

  @keyframes greyOut {
    0% { 
      stroke-width: 3;
      stroke: gold;
    }
    100% { 
      stroke-width: 2;
      stroke: grey;
    }
  }
</style>