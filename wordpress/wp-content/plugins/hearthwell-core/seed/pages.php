<?php
/**
 * Seed pages as lists of [block name, attributes]. "img:<file>" values become attachment IDs.
 * All copy is written for the fictional Hearthwell brand; the one disclosure is in the footer.
 *
 * @package HearthwellCore
 */

defined( 'ABSPATH' ) || exit;

$hw_process = array(
	'hearthwell/process',
	array(
		'eyebrow' => 'How it works',
		'heading' => 'Five steps, no surprises',
		'intro'   => 'You always know what happens next, who is doing it and what it costs.',
		'steps'   => array(
			array( 'title' => 'See your price range', 'text' => 'Answer four questions online and see a price range in two minutes.' ),
			array( 'title' => 'Home visit and measure', 'text' => 'Your project lead measures, checks what is behind the walls and talks through options.' ),
			array( 'title' => 'Fixed written quote', 'text' => 'One price, every line explained, with a start date and a finish date.' ),
			array( 'title' => 'Build with weekly updates', 'text' => 'Photos and a short note every Friday. Dust walls up, site tidy every evening.' ),
			array( 'title' => 'Final walkthrough', 'text' => 'We fix anything on your list before the last payment.' ),
		),
	),
);

$hw_promise = array(
	'hearthwell/promise',
	array(
		'eyebrow' => 'Our pricing promise',
		'heading' => 'The price we quote is the price you pay',
		'slides'  => array(
			array( 'title' => 'One fixed price', 'text' => 'Your written quote is what you pay, unless you change the plan.' ),
			array( 'title' => 'Every line explained', 'text' => 'Labour, materials, permits and disposal, each with its own cost.' ),
			array( 'title' => 'No surprise invoices', 'text' => 'Find a problem behind a wall? We stop, show you photos and price the fix before we carry on.' ),
			array( 'title' => 'Pay as work is done', 'text' => 'A small deposit, then stage payments tied to finished work you can see.' ),
		),
	),
);

$hw_cta = array( 'hearthwell/cta-band', array() );

/**
 * Service page builder: hero, what is included, materials, recent projects, FAQ, CTA.
 */
$hw_service = function ( $slug, $title, $room, $hero, $included, $materials, $faq ) use ( $hw_cta, $hw_process ) {
	$photos = array(
		'kitchen'  => array( 'hero' => 'kitchen-1', 'ba' => 'kitchen', 'ba_heading' => 'A dated kitchen, made bright' ),
		'bathroom' => array( 'hero' => 'bathroom-2', 'ba' => 'bath', 'ba_heading' => 'A tired bathroom, fully refreshed' ),
		'flooring' => array( 'hero' => 'flooring-2', 'ba' => 'floor', 'ba_heading' => 'A worn floor, brought back' ),
	)[ $room ];
	return array(
		'slug'    => $slug,
		'title'   => $title,
		'excerpt' => $hero['text'],
		'blocks'  => array(
			array(
				'hearthwell/hero',
				array(
					'eyebrow'     => $hero['eyebrow'],
					'heading'     => $hero['heading'],
					'text'        => $hero['text'],
					'imageId'        => 'img:' . $photos['hero'],
					'buttonLabel'    => 'Get a free quote',
					'buttonUrl'      => '/contact/#quote',
					'showPhone'      => false,
					'secondaryLabel' => 'See your price in 2 minutes',
					'secondaryUrl'   => '/estimate/',
					'size'           => 'compact',
				),
			),
			...( 'kitchen' === $room ? array( array( 'hearthwell/finish-picker', array( 'heading' => 'Try cabinet colours, counters and floors', 'buttonUrl' => '/contact/#quote' ) ) ) : array() ),
			array(
				'hearthwell/feature',
				array(
					'eyebrow' => 'What is included',
					'heading' => $included['heading'],
					'text'    => $included['text'],
					'list'    => implode( "\n", $included['list'] ),
					'tone'    => 'white',
				),
			),
			array(
				'hearthwell/feature',
				array(
					'eyebrow' => 'Materials',
					'heading' => $materials['heading'],
					'text'    => $materials['text'],
					'list'    => implode( "\n", $materials['list'] ),
					'imageId' => 'img:' . $materials['image'],
					'reverse' => true,
					// Cross-link to the matching Hearthwell Supply collection (S5).
					'buttonLabel' => 'flooring' === $room ? 'Order free floor samples' : 'Shop ' . $room . ' materials',
					'buttonUrl'   => 'shop:/collections/' . $room,
				),
			),
			array(
				'hearthwell/before-after',
				array(
					'eyebrow'     => 'Before and after',
					'heading'     => $photos['ba_heading'],
					'intro'       => 'Drag the handle, or use the arrow keys, to compare.',
					'beforeId'    => 'img:ba-' . $photos['ba'] . '-before',
					'afterId'     => 'img:ba-' . $photos['ba'] . '-after',
					'beforeLabel' => 'Before',
					'afterLabel'  => 'After',
				),
			),
			$hw_process,
			array(
				'hearthwell/projects-grid',
				array(
					'eyebrow'  => 'Recent work',
					'heading'  => 'Recent ' . strtolower( $title === 'Flooring' ? 'flooring projects' : $title . 's' ),
					'roomType' => $room === 'flooring' ? 'flooring' : $room,
					'count'    => 3,
				),
			),
			array( 'hearthwell/faq', array( 'heading' => 'Questions about ' . strtolower( $title ), 'items' => $faq ) ),
			$hw_cta,
		),
	);
};

$hw_pages = array(
	array(
		'slug'    => 'home',
		'title'   => 'Home',
		'excerpt' => 'Kitchen, bathroom and flooring remodeling in Greater Larkfield. A clear price and a clear plan before we touch your home.',
		'blocks'  => array(
			array(
				'hearthwell/hero',
				array(
					'eyebrow'        => 'Kitchens, bathrooms and floors in Greater Larkfield',
					'heading'        => 'Big remodels. A clear price before we start.',
					'highlight'      => 'clear price',
					'text'           => 'Tell us about your room and see a price range in two minutes. One project lead runs your job from the first visit to the final walkthrough.',
					'imageId'        => 'img:hero',
					'buttonLabel'    => 'Get a free quote',
					'buttonUrl'      => '/contact/#quote',
					'showPhone'      => false,
					'secondaryLabel' => 'See your price in 2 minutes',
					'secondaryUrl'   => '/estimate/',
					'note'           => 'Free, no obligation. A project lead replies within one working day.',
				),
			),
			array(
				'hearthwell/marquee',
				array(
					'label' => 'Photos of finished rooms',
					'tone'  => 'dark',
					'items' => array_map( fn( $n ) => array( 'imageId' => 'img:' . $n ), array( 'kitchen-1', 'bathroom-1', 'flooring-2', 'tile-2', 'living-3', 'kitchen-4', 'bathroom-3', 'cabinets', 'living-1', 'countertops' ) ),
				),
			),
			array( 'hearthwell/trust-bar', array() ),
			array(
				'hearthwell/services',
				array(
					'eyebrow' => 'What we do',
					'heading' => 'Three rooms, done properly',
					'intro'   => 'We focus on the rooms that change how a home feels every day, and our own crews do every part of the job.',
					'items'   => array(
						array( 'title' => 'Kitchen remodeling', 'text' => 'Cabinets, counters, lighting and layout changes, planned around how you cook.', 'price' => 'Most kitchens $28,000 to $95,000', 'url' => '/kitchen-remodeling/', 'imageId' => 'img:kitchen-1' ),
						array( 'title' => 'Bathroom remodeling', 'text' => 'Showers, tubs, vanities and tile, waterproofed properly behind the walls.', 'price' => 'Most bathrooms $14,000 to $38,000', 'url' => '/bathroom-remodeling/', 'imageId' => 'img:bathroom-1' ),
						array( 'title' => 'Flooring', 'text' => 'Hardwood, engineered oak, tile and waterproof vinyl, with the subfloor checked first.', 'price' => '$7 to $18 per sq ft installed', 'url' => '/flooring/', 'imageId' => 'img:flooring-1' ),
					),
				),
			),
			array(
				'hearthwell/split',
				array(
					'eyebrow' => 'Who we work with',
					'heading' => 'One crew, two kinds of client',
					'panels'  => array(
						array(
							'eyebrow'     => 'Homeowners',
							'title'       => 'Your home, your budget, one plan',
							'text'        => 'A fixed written quote, a start date and a finish date, and one person to call.',
							'list'        => "Price range online in two minutes\nFree home visit and measure\nWeekly photo updates while we build",
							'buttonLabel' => 'Get a free quote',
							'buttonUrl'   => '/contact/#quote',
							'imageId'     => 'img:living-3',
						),
						array(
							'eyebrow'     => 'Builders and businesses',
							'title'       => 'A finishing crew you can schedule',
							'text'        => 'Kitchens, bathrooms and floors for builders, landlords and small commercial spaces.',
							'list'        => "Repeatable specs across units\nOne contact for every site\nClear stage invoices",
							'buttonLabel' => 'Talk to us about a project',
							'buttonUrl'   => '/contact/#quote',
							'imageId'     => 'img:crew-1',
						),
					),
				),
			),
			array(
				'hearthwell/before-after',
				array(
					'eyebrow'     => 'Before and after',
					'heading'     => 'Same kitchen, six weeks later',
					'intro'       => 'Drag the handle, or use the arrow keys, to compare.',
					'beforeId'    => 'img:ba-kitchen-before',
					'afterId'     => 'img:ba-kitchen-after',
					'beforeLabel' => 'Before',
					'afterLabel'  => 'After',
					'caption'     => 'Bright kitchen for a 1920s bungalow in Merrow Park.',
					'linkUrl'     => '/projects/merrow-park-bungalow-kitchen/',
					'linkLabel'   => 'See the project',
				),
			),
			array(
				'hearthwell/gallery',
				array(
					'eyebrow' => 'Our work',
					'heading' => 'Recent projects',
					'intro'   => 'Kitchens, bathrooms and floors across Greater Larkfield.',
					'count'   => 8,
				),
			),
			array(
				'hearthwell/feature',
				array(
					'eyebrow'     => 'Why Hearthwell',
					'heading'     => 'Built to be easy to say yes to',
					'text'        => 'Remodeling goes wrong when prices move and nobody picks up the phone. We built the whole process to stop that happening.',
					'list'        => "One fixed written quote, every line explained\nOne project lead from first visit to handover\nDust walls up and a tidy site every evening\nNothing extra done without your written OK\nStage payments tied to finished work",
					'imageId'     => 'img:crew-4',
					'buttonLabel' => 'Get a free quote',
					'buttonUrl'   => '/contact/#quote',
					'reverse'     => true,
					'tone'        => 'white',
				),
			),
			$hw_process,
			$hw_promise,
			array(
				'hearthwell/marquee',
				array(
					'label' => 'What we work on',
					'tone'  => 'brand',
					'words' => "Kitchens\nBathrooms\nFlooring\nTile\nCabinets\nCountertops\nLighting",
				),
			),
			array(
				'hearthwell/cta-band',
				array(
					'heading'     => 'Ready when you are. Get your free quote.',
					'text'        => 'Five short steps, or see a price range in two minutes first.',
					'buttonLabel' => 'Get a free quote',
					'buttonUrl'   => '/contact/#quote',
					'showPhone'   => true,
				),
			),
			array( 'hearthwell/service-areas', array( 'eyebrow' => 'Where we work', 'heading' => 'Serving Greater Larkfield', 'intro' => 'Our crews work across four towns, all within 30 minutes of the workshop.' ) ),
			array( 'hearthwell/quote-form', array( 'eyebrow' => 'Contact', 'heading' => 'Request your free quote', 'intro' => 'Five short steps. A project lead replies within one working day with a time for a home visit.' ) ),
		),
	),

	$hw_service(
		'kitchen-remodeling',
		'Kitchen remodeling',
		'kitchen',
		array(
			'eyebrow' => 'Kitchen remodeling',
			'heading' => 'A kitchen planned around how you actually cook',
			'text'    => 'Most Hearthwell kitchens cost between $28,000 and $95,000 and take five to nine weeks. You get a fixed price before work starts.',
		),
		array(
			'heading' => 'One price covers the whole job',
			'text'    => 'You will not need to hire anyone else. Your quote lists each of these with its cost.',
			'list'    => array( 'Design visit, measurements and a 3D layout', 'Permits and inspections', 'Demolition, disposal and dust protection', 'Electrical, plumbing and ventilation', 'Cabinets, counters, backsplash and hardware', 'Lighting, paint and final clean' ),
		),
		array(
			'heading' => 'Finishes that last',
			'text'    => 'We use a short list of materials we trust and can stand behind.',
			'list'    => array( 'Solid-wood or plywood cabinet boxes, never particleboard', 'Quartz, granite and butcher-block counters', 'Ceramic, porcelain and zellige backsplash tile', 'Engineered oak and waterproof vinyl floors' ),
			'image'   => 'countertops',
		),
		array(
			array( 'question' => 'How long does a kitchen remodel take?', 'answer' => 'Five to nine weeks of work for most kitchens, after a two to four week planning stage. Your quote gives a start and finish date.' ),
			array( 'question' => 'Can we live at home during the work?', 'answer' => 'Yes. We set up dust walls and a temporary sink and microwave station so you can still make simple meals.' ),
			array( 'question' => 'Do you move plumbing and walls?', 'answer' => 'Yes, after checking what is behind the wall. Moving plumbing on a concrete slab costs more, and we price it before you commit.' ),
			array( 'question' => 'What if you find a problem once walls are open?', 'answer' => 'We stop, show you photos and give you a fixed price for the fix. Nothing extra is done without your written OK.' ),
		)
	),

	$hw_service(
		'bathroom-remodeling',
		'Bathroom remodeling',
		'bathroom',
		array(
			'eyebrow' => 'Bathroom remodeling',
			'heading' => 'A bathroom that stays dry, bright and easy to clean',
			'text'    => 'Most Hearthwell bathrooms cost between $14,000 and $38,000 and take three to five weeks, with waterproofing done properly behind every tile.',
		),
		array(
			'heading' => 'Everything from the studs out',
			'text'    => 'Most of the work in a good bathroom is the part you never see. Your quote lists each step.',
			'list'    => array( 'Safe removal of old tile and fixtures', 'Waterproof backer board and sealed membranes', 'Plumbing, venting and an extractor fan on a humidity sensor', 'Tile, vanity, tub or shower and fittings', 'Lighting, mirror, paint and final clean' ),
		),
		array(
			'heading' => 'Materials for wet rooms',
			'text'    => 'Every material we use in bathrooms is rated for constant moisture.',
			'list'    => array( 'Porcelain and natural stone tile', 'Solid-surface and quartz vanity tops', 'Freestanding, alcove and walk-in shower options', 'Heated floor mats on request' ),
			'image'   => 'tile-1',
		),
		array(
			array( 'question' => 'How long will we be without a bathroom?', 'answer' => 'Usually three to five weeks. If it is your only bathroom, we can plan the work so the toilet is back in use each evening.' ),
			array( 'question' => 'Can you turn a tub into a walk-in shower?', 'answer' => 'Yes. We check the floor slope and drain position first, then price the conversion in the quote.' ),
			array( 'question' => 'Do you deal with old tile that may contain asbestos?', 'answer' => 'We test older tile before lifting it. If a test is positive, licensed specialists remove it before our work begins.' ),
		)
	),

	$hw_service(
		'flooring',
		'Flooring',
		'flooring',
		array(
			'eyebrow' => 'Flooring',
			'heading' => 'Floors laid flat, quiet and built to last',
			'text'    => 'Most Hearthwell flooring projects cost $7 to $18 per square foot installed and take three to seven days, with the subfloor checked and levelled first.',
		),
		array(
			'heading' => 'We fix what is underneath first',
			'text'    => 'Squeaks, gaps and cracked tile usually come from a poor subfloor. We check it before anything else.',
			'list'    => array( 'Removal and disposal of old flooring', 'Moisture testing on slabs and basements', 'Subfloor repair and levelling', 'Underlayment, installation and transitions', 'New baseboards and trim' ),
		),
		array(
			'heading' => 'Choose by room, not by trend',
			'text'    => 'Order free samples from Hearthwell Supply and see them in your own light before you decide.',
			'list'    => array( 'Engineered oak and solid hardwood', 'Waterproof luxury vinyl plank for kitchens and basements', 'Porcelain tile for bathrooms and entries', 'Refinishing for original hardwood that can be saved' ),
			'image'   => 'flooring-3',
		),
		array(
			array( 'question' => 'Can new floors go over the old ones?', 'answer' => 'Sometimes. We check height at doors and stairs and the condition of the old floor, then tell you honestly whether it should come up.' ),
			array( 'question' => 'Which floor is best for a basement?', 'answer' => 'Waterproof luxury vinyl plank over a vapour barrier, after a moisture test on the slab.' ),
			array( 'question' => 'Do we need to move our furniture?', 'answer' => 'No. We move furniture out of the room and back again, except pianos, safes and large aquariums.' ),
		)
	),

	array(
		'slug'    => 'about',
		'title'   => 'About',
		'order'   => 5,
		'excerpt' => 'A small team of builders and project leads. One person runs your job from start to finish.',
		'blocks'  => array(
			array(
				'hearthwell/hero',
				array(
					'eyebrow'     => 'About Hearthwell',
					'heading'     => 'A small team that answers its phone',
					'text'        => 'Builders and project leads who plan carefully, keep the site tidy and call you back the same day.',
					'imageId'     => 'img:crew-1',
					'buttonLabel' => 'Get a free quote',
					'buttonUrl'   => '/contact/#quote',
					'showPhone'   => true,
					'size'        => 'compact',
				),
			),
			array(
				'hearthwell/process',
				array(
					'eyebrow'  => 'What we believe',
					'heading'  => 'Four promises',
					'numbered' => false,
					'steps'    => array(
						array( 'title' => 'One price', 'text' => 'The written quote is what you pay, unless you change the plan.' ),
						array( 'title' => 'One project lead', 'text' => 'The person who measures your room runs the job and picks up the phone.' ),
						array( 'title' => 'A tidy site', 'text' => 'Dust walls, floor protection and a clean-up every evening.' ),
						array( 'title' => 'Honest advice', 'text' => 'If your floor can be refinished instead of replaced, we will say so.' ),
					),
				),
			),
			array(
				'hearthwell/feature',
				array(
					'eyebrow' => 'The team',
					'heading' => 'Who you will meet',
					'text'    => 'Four people cover every job, so you always know who is coming.',
					'list'    => "Maya Ortiz, founder and project lead\nSam Whitlock, lead carpenter\nJordan Reyes, tile and bathroom specialist\nAlex Moreau, design and estimating",
					'imageId' => 'img:crew-3',
				),
			),
			$hw_cta,
		),
	),

	array(
		'slug'    => 'financing',
		'title'   => 'Financing',
		'order'   => 6,
		'excerpt' => 'Plain-language ways to pay for a remodel, explained without sales talk.',
		'blocks'  => array(
			array(
				'hearthwell/hero',
				array(
					'eyebrow'     => 'Financing',
					'heading'     => 'Ways to pay for a remodel, in plain English',
					'text'        => 'Most homeowners pay for a remodel with savings, a home equity loan or line of credit, or a personal loan. Here is how each works.',
					'imageId'     => 'img:living-2',
					'buttonLabel' => 'See your price first',
					'buttonUrl'   => '/estimate/',
					'showPhone'   => false,
					'size'        => 'compact',
					'note'        => 'General information, not financial advice. We do not name or recommend any lender.',
				),
			),
			array(
				'hearthwell/feature',
				array(
					'eyebrow' => 'Payment schedule',
					'heading' => 'You never pay ahead of the work',
					'text'    => 'Every Hearthwell job is paid in stages tied to finished work you can see.',
					'list'    => "10% deposit to book your start date\n40% when cabinets or tile arrive on site\n40% at substantial completion\n10% after the final walkthrough",
					'tone'    => 'white',
				),
			),
			array(
				'hearthwell/faq',
				array(
					'heading' => 'Common financing options',
					'items'   => array(
						array( 'question' => 'What is a home equity line of credit?', 'answer' => 'A revolving loan secured on your home. You borrow what you need as the project goes and pay interest only on what you use. Rates are often lower than personal loans because your home is the security.' ),
						array( 'question' => 'What is a home equity loan?', 'answer' => 'A one-off loan secured on your home with a fixed amount and usually a fixed rate. It suits projects with a firm price, like a quote from us.' ),
						array( 'question' => 'What about a personal loan?', 'answer' => 'An unsecured loan, faster to arrange and not tied to your home, but usually at a higher rate. It can suit smaller jobs like a single floor.' ),
						array( 'question' => 'Do you offer financing yourselves?', 'answer' => 'No. We are a building company, not a lender. We give you a fixed written quote you can take to the bank or credit union of your choice.' ),
					),
				),
			),
			$hw_cta,
		),
	),

	array(
		'slug'    => 'contact',
		'title'   => 'Contact',
		'order'   => 7,
		'excerpt' => 'Call, email or request a free written quote.',
		'blocks'  => array(
			array(
				'hearthwell/hero',
				array(
					'eyebrow'     => 'Contact and free quote',
					'heading'     => 'Get a free quote',
					'highlight'   => 'free quote',
					'text'        => 'Five short steps, about three minutes. A project lead replies within one working day with a time for a home visit.',
					'imageId'     => 'img:living-3',
					'buttonLabel' => 'Start the quote form',
					'buttonUrl'   => '#quote',
					'showPhone'   => true,
					'size'        => 'compact',
				),
			),
			array( 'hearthwell/quote-form', array() ),
			array(
				'hearthwell/feature',
				array(
					'eyebrow' => 'Other ways to reach us',
					'heading' => 'Talk to a project lead',
					'text'    => 'Prefer to talk it through? Call, email or drop by the workshop.',
					'list'    => "Phone: (555) 555-0142\nEmail: hello@hearthwell.example\nWorkshop: 218 Juniper Row, Larkfield\nHours: Mon to Fri 8am to 6pm, Sat 9am to 1pm",
					'imageId' => 'img:crew-3',
					'tone'    => 'white',
				),
			),
		),
	),

	array(
		'slug'    => 'thanks',
		'parent'  => 'contact',
		'title'   => 'Thanks for your request',
		'order'   => 9,
		'excerpt' => 'Here is a copy of what you sent, kept in this browser so you can check it.',
		'blocks'  => array(
			array( 'hearthwell/quote-summary', array() ),
		),
	),

	array(
		'slug'    => 'estimate',
		'image'   => 'living-6',
		'title'   => 'Cost estimator',
		'order'   => 8,
		'excerpt' => 'Four questions, one price range, and the table it comes from.',
		'blocks'  => array(
			// The page header already introduces the tool, so the block's own head stays empty.
			array( 'hearthwell/estimator', array( 'eyebrow' => '', 'heading' => '', 'intro' => '' ) ),
		),
	),
);

$hw_pages[] = array(
	'slug'    => 'photo-credits',
	'title'   => 'Photo credits',
	'order'   => 10,
	'excerpt' => 'Who took the photos on this site, and where they come from.',
	'blocks'  => array( array( 'hearthwell/credits', array() ) ),
);

// Search titles and descriptions (the "Search and sharing" box), kept apart from the
// page content so they are easy to review side by side. Each description names the
// demo, because a fictional business should never look real in search results.
$hw_seo = array(
	'home'                => array( 'Kitchen, Bath & Flooring Remodeling | Hearthwell', 'Kitchen, bathroom and flooring remodeling in Greater Larkfield, with a sample price online in two minutes. Hearthwell is a fictional demo company.' ),
	'kitchen-remodeling'  => array( 'Kitchen Remodeling in Greater Larkfield | Hearthwell', 'Kitchen remodeling in Greater Larkfield: cabinets, counters, lighting and layout, with a fixed written quote. Try the finish picker. Fictional demo company.' ),
	'bathroom-remodeling' => array( 'Bathroom Remodeling in Greater Larkfield | Hearthwell', 'Bathroom remodeling in Greater Larkfield: showers, tubs, vanities and tile, planned around your daily routine. Fictional demo company with sample prices.' ),
	'flooring'            => array( 'Flooring Installation in Greater Larkfield | Hearthwell', 'Hardwood, engineered oak, vinyl plank and tile flooring installed across Greater Larkfield, with a sample price per square foot. Fictional demo company.' ),
	'about'               => array( 'About Our Team | Hearthwell Remodeling', 'Meet the fictional team behind Hearthwell Remodeling: one project lead runs your job from the first visit to the final walkthrough. A portfolio demo.' ),
	'financing'           => array( 'Financing a Remodel, Explained | Hearthwell', 'A plain-language guide to paying for a remodel: home equity lines, home equity loans and personal loans. No lender names and no sales talk. Demo site.' ),
	'photo-credits'       => array( 'Photo Credits | Hearthwell Remodeling', 'The photographers and sources behind every photo on the Hearthwell Remodeling site. Hearthwell is a fictional demo company.' ),
	'contact'             => array( 'Contact and Free Quote | Hearthwell Remodeling', 'Call, email or request a free written quote for a kitchen, bathroom or flooring project in five short steps. Hearthwell is a fictional demo company.' ),
	'estimate'            => array( 'Remodeling Cost Estimator | Hearthwell Remodeling', 'See a sample price range for a kitchen, bathroom or flooring remodel in four quick questions, with the full pricing table shown. Demo, not a real quote.' ),
);

return array_map(
	function ( $page ) use ( $hw_seo ) {
		if ( isset( $hw_seo[ $page['slug'] ] ) ) {
			$page['meta'] = array(
				'hw_seo_title'       => $hw_seo[ $page['slug'] ][0],
				'hw_seo_description' => $hw_seo[ $page['slug'] ][1],
			);
		}
		return $page;
	},
	$hw_pages
);
