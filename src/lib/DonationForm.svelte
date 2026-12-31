<script>
	import { onDestroy, onMount, tick } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { env } from '$env/dynamic/public';
	import { loadStripe } from '@stripe/stripe-js';

	const minimumAmount = 1;
	const maximumAmount = 10000;

	let amount = $state('10.00');
	let email = $state('');
	let step = $state('amount');
	let isLoading = $state(false);
	let errorMessage = $state('');
	let completionMessage = $state('Checking your payment status…');
	let paymentElementHost = $state();
	let paymentElement;
	let checkoutActions;

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		if (params.get('donation') !== 'complete') return;

		step = 'complete';
		const sessionId = params.get('session_id');
		if (sessionId) {
			void checkPaymentStatus(sessionId);
		} else {
			completionMessage = 'We could not verify this payment. Please check your Stripe receipt.';
		}
	});

	onDestroy(() => paymentElement?.destroy());

	async function beginCheckout(event) {
		event.preventDefault();
		isLoading = true;
		errorMessage = '';

		try {
			if (!env.PUBLIC_STRIPE_PUBLISHABLE_KEY) {
				throw new Error('Payments are not configured yet. Please try again later.');
			}

			const response = await fetch('/api/checkout-sessions', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ amount })
			});
			const result = await response.json().catch(() => null);

			if (!response.ok) {
				throw new Error(result?.message ?? 'Unable to start checkout. Please try again.');
			}
			if (!result?.clientSecret) {
				throw new Error('Checkout could not be initialized. Please try again.');
			}

			const stripe = await loadStripe(env.PUBLIC_STRIPE_PUBLISHABLE_KEY);
			if (!stripe) {
				throw new Error('Stripe.js could not be loaded. Please try again.');
			}

			const checkout = await stripe.initCheckoutElementsSdk({
				clientSecret: result.clientSecret,
				elementsOptions: {
					appearance: {
						theme: 'night',
						variables: {
							colorPrimary: '#ffd700',
							colorBackground: '#17130a',
							colorText: '#f8f8ff',
							colorDanger: '#ffb4ab',
							fontFamily: 'Helvetica, sans-serif',
							borderRadius: '4px'
						}
					}
				}
			});
			const actionsResult = await checkout.loadActions();
			if (actionsResult.type === 'error') {
				throw new Error(actionsResult.error.message);
			}

			checkoutActions = actionsResult.actions;
			step = 'payment';
			await tick();

			paymentElement = checkout.createPaymentElement();
			paymentElement.mount(paymentElementHost);
		} catch (error) {
			paymentElement?.destroy();
			paymentElement = undefined;
			checkoutActions = undefined;
			step = 'amount';
			errorMessage =
				error instanceof Error ? error.message : 'Unable to start checkout. Please try again.';
		} finally {
			isLoading = false;
		}
	}

	async function confirmPayment(event) {
		event.preventDefault();
		if (!checkoutActions) return;

		isLoading = true;
		errorMessage = '';

		try {
			const result = await checkoutActions.confirm({ email });
			if (result.type === 'error') {
				errorMessage = result.error.message;
			} else {
				step = 'complete';
			}
		} catch (error) {
			errorMessage =
				error instanceof Error
					? error.message
					: 'Payment could not be confirmed. Please try again.';
		} finally {
			isLoading = false;
		}
	}

	async function checkPaymentStatus(sessionId) {
		try {
			const response = await fetch(
				`/api/checkout-sessions?session_id=${encodeURIComponent(sessionId)}`
			);
			const result = await response.json().catch(() => null);

			if (!response.ok) {
				throw new Error(result?.message ?? 'Unable to verify payment status.');
			}

			completionMessage =
				result?.paymentStatus === 'paid'
					? 'Payment confirmed. Thank you for supporting Crossroads.'
					: 'Your payment has not been confirmed yet. It may still be processing.';
		} catch (error) {
			completionMessage =
				error instanceof Error
					? error.message
					: 'Unable to verify payment status. Please check your Stripe receipt.';
		}
	}

	function startAnotherContribution() {
		replaceState(window.location.pathname, {});
		errorMessage = '';
		completionMessage = 'Checking your payment status…';
		step = 'amount';
	}

	function changeAmount() {
		paymentElement?.destroy();
		paymentElement = undefined;
		checkoutActions = undefined;
		errorMessage = '';
		step = 'amount';
	}
</script>

<section class="donation" aria-labelledby="donation-heading">
	{#if step === 'complete'}
		<h2 id="donation-heading">Checkout status</h2>
		<p aria-live="polite">{completionMessage}</p>
		<button type="button" class="secondary" onclick={startAnotherContribution}>
			Make another contribution
		</button>
	{:else}
		<h2 id="donation-heading">Pay what you can</h2>

		{#if step === 'amount'}
			<form onsubmit={beginCheckout}>
				<label for="donation-amount">Contribution amount (CAD)</label>
				<div class="amount-field">
					<span aria-hidden="true">$</span>
					<input
						id="donation-amount"
						name="amount"
						type="text"
						inputmode="decimal"
						pattern="[0-9]+([.][0-9][0-9]?)?"
						maxlength="8"
						required
						bind:value={amount}
						disabled={isLoading}
					/>
				</div>
				<p class="hint">
					Choose an amount from ${minimumAmount} to ${maximumAmount.toLocaleString()} CAD.
				</p>
				<button type="submit" disabled={isLoading}>
					{isLoading ? 'Preparing payment…' : 'Continue to payment'}
				</button>
			</form>
		{:else}
			<form onsubmit={confirmPayment}>
				<label for="donation-email">Email address</label>
				<div class="email-field">
					<input
						id="donation-email"
						name="email"
						type="email"
						autocomplete="email"
						required
						bind:value={email}
						disabled={isLoading}
					/>
				</div>
				<div bind:this={paymentElementHost}></div>
				<div class="actions">
					<button type="button" class="secondary" onclick={changeAmount} disabled={isLoading}>
						Change amount
					</button>
					<button type="submit" disabled={isLoading}>
						{isLoading ? 'Processing…' : `Pay $${amount} CAD`}
					</button>
				</div>
			</form>
		{/if}
	{/if}

	{#if errorMessage}
		<p class="error" role="alert">{errorMessage}</p>
	{/if}
</section>

<style>
	.donation {
		max-width: 36rem;
		margin: 2rem auto 4rem;
		padding: 1.5rem 10dvw;
		color: ghostwhite;
		font-family: Helvetica, sans-serif;
	}

	h2 {
		margin: 0 0 1rem;
		color: gold;
		font-size: 1.5rem;
		font-weight: 400;
	}

	form {
		display: grid;
		gap: 0.75rem;
	}

	label,
	.hint {
		font-size: 1rem;
	}

	.amount-field,
	.email-field {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem;
		border: 1px solid rgb(255 255 255 / 45%);
		border-radius: 4px;
		background: rgb(0 0 0 / 35%);
	}

	input {
		width: 100%;
		border: 0;
		outline: 0;
		background: transparent;
		color: inherit;
		font: inherit;
	}

	.hint {
		margin: 0;
		color: rgb(248 248 255 / 75%);
	}

	button {
		min-height: 2.75rem;
		padding: 0.6rem 1rem;
		border: 1px solid gold;
		border-radius: 4px;
		background: gold;
		color: #17130a;
		font: inherit;
		cursor: pointer;
	}

	button:disabled {
		cursor: wait;
		opacity: 0.65;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		justify-content: space-between;
	}

	.secondary {
		background: transparent;
		color: ghostwhite;
	}

	.error {
		color: #ffb4ab;
	}
</style>
