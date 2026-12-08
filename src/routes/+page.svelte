<script>
  import { poemIndex, piTail, extraTailEnd, poemTailIndexMap, currentPoemId } from '$lib/store.js';
  import IndexCard from '$lib/IndexCard.svelte';

  let { data } = $props();

  const usedTailIndices = [];
  Object.keys($poemIndex).forEach(docId => {
    const index = Number($poemIndex[docId].piTailIndex);
    usedTailIndices.push(index);
    $poemTailIndexMap[index] = docId;
  });
  
  function initializePiTail() {
    $piTail = data.longTailOfPi.slice(0, maxIndex + 3);
    $extraTailEnd = data.longTailOfPi.slice(
      $piTail.length + 1,
      $piTail.length + 21
    );
  }
  
  const maxIndex = Math.max(...usedTailIndices);
  initializePiTail();
  $currentPoemId = undefined;
</script>

<IndexCard />