<script>
  import Map from '$lib/Map.svelte';
  import Matrix from '$lib/Matrix.svelte';
  import Modal from '$lib/Modal.svelte';
  import { selectionWindow, isEmForMatrix, currentPoemId, isModalOpen } from '$lib/store.js';

  const selectionWindowHydrated = selectionWindow.hydrated;
  let indexCardEl = $state(undefined);
  let isSideFlip = $state(false);
  let isMapMarkerSelected = $state(false);
  let isMatrixSliceSelected = $state(false);

  $effect(() => {
    if ($isEmForMatrix) {
      document.fonts
        .load('300 1em "Bitcount Prop Single"', 'Crossroads')
        .catch((error) => {
          console.error('Could not preload Bitcount Prop Single:', error);
        });
    } 
  });

  $effect(() => {
    if (isMapMarkerSelected && isMatrixSliceSelected) rotateCard();
  });

  async function showPoem(e) {
    if (e.propertyName === 'transform' && $currentPoemId !== undefined) {
      window.location.assign(`/${$currentPoemId}`);
    } 
  }

  function rotateCard() {
    const rAngle = $isEmForMatrix ? -90 : 270;
    indexCardEl.style.transform = `rotateY(${rAngle}deg)`;
  }

</script>

<div id="index-container">
  {#if $isModalOpen}
    <Modal />
  {/if}
  {#if $selectionWindowHydrated }
    <div id="index-card" bind:this={ indexCardEl } class:flipped={ $isEmForMatrix } ontransitionend={ showPoem }>
      <div id="map-index" class="card-side">
        <Map on:markerSelected={ () => { isMapMarkerSelected = true } } />
      </div>
      <div id="matrix-index" class="card-side">
        <Matrix on:piSliceSelected={ () => { isMatrixSliceSelected = true } } />
      </div>
    </div>
  {/if}
</div>


<style>
  #index-container {
    perspective: 1200px;
    width: 100%;
    height: 100%;
  }
  
  #index-card {
    width: 100%;
    height: 100%; 
    transform-style: preserve-3d;
    transition-timing-function: ease-in-out;
    transition-duration: 1s;
  }
  
  #index-card.flipped {
    transform: rotateY(180deg);
  }
  
  .card-side {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    top: 0;
    left: 0;
  }
  
  .card-side#map-index {
    z-index: -1;
  }
  
  .card-side#matrix-index {
    transform: rotateY(180deg);
  }
</style>
