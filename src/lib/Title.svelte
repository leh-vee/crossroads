<script>
  import { quadInOut, quadOut } from 'svelte/easing';
  import { tweened } from 'svelte/motion';
  import { onMount, createEventDispatcher } from 'svelte';
  import { poemMetadata, isCurrentPoemRead } from '$lib/store.js';
  import markdownit from 'markdown-it';
  import fitty from 'fitty';

  const md = markdownit();
  const dispatch = createEventDispatcher();

  let title = $derived($poemMetadata.title);
  let isTitled = $state(false);

  let epigraphRaw = $derived($poemMetadata.epigraph);
  let epigraphText = $derived.by(() => {
    return typeof epigraphRaw === 'string' ? epigraphRaw.trim() : '';
  });
  let hasEpigraph = $derived(epigraphText.length > 0);
  let renderedEpigraph = $derived.by(() => {
    return hasEpigraph ? md.renderInline(epigraphText) : '';
  });

  let epigraphEl = $state();
  let epigraphFitty;

  function fitEpigraph() {
    if (!epigraphEl) return;

    epigraphFitty?.unsubscribe();
    epigraphFitty = fitty(epigraphEl, {
      minSize: 8,
      maxSize: parseFloat(getComputedStyle(epigraphEl).fontSize),
      multiLine: false
    });
  }

  const finalCharIndex = tweened(0, {
    duration: Math.PI * 1000,
    easing: quadInOut
  });

  const widthPercent = tweened(0, {
    duration: Math.PI * 1000,
    easing: quadOut
  });

  let typedTitle = $derived(title.slice(0, $finalCharIndex));

  onMount(async () => {
    await widthPercent.set(100);
    await finalCharIndex.set(title.length);
    dispatch('titled');
    isTitled = true;
  });

  onMount(() => {
    window.addEventListener('resize', fitEpigraph);

    return () => {
      window.removeEventListener('resize', fitEpigraph);
    };
  });

  $effect(() => {
    if (!epigraphEl) return;

    fitEpigraph();

    return () => {
      epigraphFitty?.unsubscribe();
    };
  });

</script>

<div id='wrapper'>
  <div id='title' class:cool={ $isCurrentPoemRead } style="width: {$widthPercent}%">{ typedTitle }</div>
  {#if hasEpigraph }<div id='epigraph' bind:this={ epigraphEl } class:visible={ isTitled }>{@html renderedEpigraph }</div>{/if}
</div>

<style>

  #wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    margin: 5px auto 0;
    width: 80%;
  }
  
  #wrapper div {
    line-height: 1;
    font-weight: 400;
    text-align: left;
  }
  
  #title {
    margin: 5px 0 0;
    padding: 0 0 1px;
    font-size: 5dvw;
    height: 5dvw;
    color: var(--moon-glow-fill);
    border-bottom: 2px solid var(--moon-glow-stroke);
  }
  
  #title.cool {
    animation: cool 3.14s ease-out forwards;
  }
  
  #epigraph {
    margin: 4px 0 5px;
    font-size: 3dvw;
    height: 3dvw;
    font-family: Arial;
    width: 100%;
    white-space: nowrap;
  }
  
  #epigraph.visible {
    animation: concretize 1s ease-out forwards;
  }

  @keyframes cool {
    0%   { 
      border-color: gold;
    }
    100% { 
      border-color: var(--moon-glow-stroke); 
    }
  }

  @keyframes concretize {
    0%   { 
      color: #CDA532;
      opacity: 0;
    }
    100% { 
      color: ghostwhite;
      opacity: 1;
    }
  }

</style>