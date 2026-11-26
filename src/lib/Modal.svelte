<script>
  import { isModalOpen } from '$lib/store.js';
  import welcome from '$lib/content/welcomeLetter.txt?raw';

  const paragraphs = welcome.trim().split(/\r?\n\s*\r?\n/);
</script>

<div id="modal">
  <button id="close-btn" onclick={() => $isModalOpen = false} 
    aria-label="Close modal">&times;</button>
  <div id="modal-content">
    <h1>About Us</h1>
    {#each paragraphs as paragraph}
      <p>{paragraph}</p>
    {/each}
  </div>
</div>

<style>
  #modal {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 3;
    background-color: rgba(255, 255, 255, 0);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  #close-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: none;
    border: none;
    cursor: pointer;
    color: white;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: larger;
    transition: background-color 0.2s;
  }

  #close-btn:hover {
    background-color: rgba(0, 0, 0, 0.1);
  }

  #modal-content {
    width: min(48rem, calc(100% - 3rem));
    max-height: calc(100% - 6rem);
    margin: 0 auto;
    overflow-y: auto;
    color: ghostwhite;
    font-family: Helvetica, sans-serif;
    line-height: 1.5;
  }

  h1 {
    text-align: center;
    margin: 10px;
    padding: 0;
    font-family: "Bitcount Prop Single", system-ui;
    color: gold;
    font-weight: 300;
    font-size: 13dvw;
  }

  p {
    margin: 1rem 0;
    white-space: pre-line;
  }
</style>