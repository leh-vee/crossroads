import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import Stripe from 'stripe';

const MINIMUM_AMOUNT_CENTS = 100;
const MAXIMUM_AMOUNT_CENTS = 1_000_000;

function amountToCents(amount) {
	if (typeof amount !== 'string' || !/^\d{1,5}(?:\.\d{1,2})?$/.test(amount)) {
		return null;
	}

	const [dollars, cents = ''] = amount.split('.');
	const amountInCents = Number(dollars) * 100 + Number(cents.padEnd(2, '0'));

	if (amountInCents < MINIMUM_AMOUNT_CENTS || amountInCents > MAXIMUM_AMOUNT_CENTS) {
		return null;
	}

	return amountInCents;
}

export async function POST({ request, url }) {
	let body;

	try {
		body = await request.json();
	} catch (error) {
		if (error instanceof SyntaxError) {
			return json({ message: 'Request body must be valid JSON.' }, { status: 400 });
		}
		throw error;
	}

	const amount = amountToCents(body?.amount);
	if (amount === null) {
		return json(
			{ message: 'Choose an amount from $1 to $10,000 CAD, with up to two decimal places.' },
			{ status: 400 }
		);
	}

	if (!env.STRIPE_SECRET_KEY) {
		return json({ message: 'Payments are not configured yet.' }, { status: 503 });
	}

	const stripe = new Stripe(env.STRIPE_SECRET_KEY);
	const session = await stripe.checkout.sessions.create({
		ui_mode: 'elements',
		managed_payments: { enabled: false },
		mode: 'payment',
		line_items: [
			{
				price_data: {
					currency: 'cad',
					product_data: { name: 'Support Crossroads' },
					unit_amount: amount
				},
				quantity: 1
			}
		],
		return_url: `${url.origin}/?donation=complete&session_id={CHECKOUT_SESSION_ID}`
	});

	if (!session.client_secret) {
		return json({ message: 'Stripe did not return a checkout client secret.' }, { status: 502 });
	}

	return json({ clientSecret: session.client_secret });
}

export async function GET({ url }) {
	const sessionId = url.searchParams.get('session_id');
	if (!sessionId || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
		return json({ message: 'A valid Checkout Session ID is required.' }, { status: 400 });
	}

	if (!env.STRIPE_SECRET_KEY) {
		return json({ message: 'Payments are not configured yet.' }, { status: 503 });
	}

	const stripe = new Stripe(env.STRIPE_SECRET_KEY);
	const session = await stripe.checkout.sessions.retrieve(sessionId);

	return json({ paymentStatus: session.payment_status });
}
