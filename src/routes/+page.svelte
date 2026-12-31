<script>
  import { onMount } from 'svelte';
  import { poemIndex, piTail, extraTailEnd, poemTailIndexMap, currentPoemId, isModalOpen } from '$lib/store.js';
  import IndexCard from '$lib/IndexCard.svelte';

  let { data } = $props();

  onMount(() => {
    if (new URLSearchParams(window.location.search).get('donation') === 'complete') {
      $isModalOpen = true;
    }
  });

  const usedTailIndices = [];
  Object.keys($poemIndex).forEach(docId => {
    const index = Number($poemIndex[docId].piTailIndex);
    usedTailIndices.push(index);
    $poemTailIndexMap[index] = docId;
  });
  
  function initializeStore() {
    $piTail = data.longTailOfPi.slice(0, maxIndex + 3);
    $extraTailEnd = data.longTailOfPi.slice(
      $piTail.length + 1,
      $piTail.length + 21
    );
  }
  
  const maxIndex = Math.max(...usedTailIndices);
  initializeStore();
  $currentPoemId = undefined;
</script>

<IndexCard />