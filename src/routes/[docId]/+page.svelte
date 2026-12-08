<script>
  import { currentPoemId, poemMetadata, poemLines, poemIndex } from '$lib/store.js';
  import ThePage from '$lib/ThePage.svelte';

  let { data } = $props();

  initializeStore();
  
  function initializeStore() {
    if ($currentPoemId !== data.docId ) {
      $currentPoemId = data.docId;
      const indexMetadata = $poemIndex[$currentPoemId];
      $poemMetadata = { ...indexMetadata, ...data.poemMetadata };
      $poemLines = data.lines
    }   
  }
</script>

<ThePage />