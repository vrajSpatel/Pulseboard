const names = `Aisha Khan|Liam Murphy|Priya Nair|Noah Tremblay|Sofia Rossi|Ethan Clarke|Mei Chen|Omar Haddad
Grace MacDonald|Lucas Silva|Fatima Ali|Owen Fraser|Chloe Martin|Arjun Mehta|Hannah Boudreau|Daniel Kim
Zara Hussain|Jack Gillis|Ananya Rao|Ben Cormier|Isla Campbell|Mateo Garcia|Nora Walsh|Tariq Aziz
Emily Fougere|Samuel Osei|Leila Farah|Connor Beaton|Diya Shah|Marcus Lee|Julia Nowak|Ryan Chisholm
Amara Okafor|Felix Wagner|Tara Singh|Colin MacNeil|Yuki Tanaka|Adam Pierce|Maya Desai|Logan Roy
Ines Moreau|Hugo Landry|Sana Malik|Peter Doyle|Ruth Mensah|Kabir Joshi|Ella Forbes|Victor Santos
Megan Rankin|Ali Rahimi|Clara Dubois|Theo Bennett|Neha Gupta|Simon Grant|Olivia Stone|Jonah Levi
Rosa Diaz|Dylan Shaw`.split(/[|\n]/);

// rice is [impact, confidence, effort in weeks]. Reach comes from votes and followers.
const ideas = [
  { title: 'Schedule an order for later', category: 'Ordering', votes: 41, rice: [2, 80, 3], column: 'now',
    description: 'Let me pick a pickup time so lunch is ready when my lecture ends.' },
  { title: 'Pay with my meal plan', category: 'Payments', votes: 46, rice: [3, 70, 8], column: 'next',
    description: 'Use meal plan dollars at checkout instead of a credit card.' },
  { title: 'Allergy filters on menus', category: 'Menus', votes: 33, rice: [3, 90, 2.5], column: 'now',
    description: 'Hide dishes that contain nuts, dairy or gluten. I have to call the restaurant every time.' },
  { title: 'Live map of the courier', category: 'Delivery', votes: 38, rice: [1, 80, 6], column: 'later',
    description: 'Show where the delivery person is on a map after the order leaves the restaurant.' },
  { title: 'Group ordering with a shared cart', category: 'Ordering', votes: 27, rice: [2, 60, 5], column: 'next',
    description: 'Everyone in my study group adds their own items to one cart from a link.' },
  { title: 'Show wait times before I order', category: 'Ordering', votes: 30, rice: [2, 80, 4], column: 'next',
    description: 'Display how long each kitchen takes right now so I can choose the fastest place.' },
  { title: 'Drop-off notes for the courier', category: 'Delivery', votes: 24, rice: [1, 100, 1], column: 'now',
    description: 'Tell the driver which entrance of the residence to use.' },
  { title: 'Loyalty points', category: 'Accounts', votes: 29, rice: [1, 60, 6], column: 'later',
    description: 'Earn points on each order and trade them for a free meal.' },
  { title: 'Log in with my university account', category: 'Accounts', votes: 21, rice: [1, 80, 3], column: 'later',
    description: 'Single sign-on with the campus email instead of another password.' },
  { title: 'Late night delivery', category: 'Delivery', votes: 26, rice: [2, 50, 6],
    description: 'Delivery stops at nine but the library is open until midnight.' },
  { title: 'Calories and nutrition info', category: 'Menus', votes: 18, rice: [0.5, 80, 4],
    description: 'Show calories and protein for each dish.' },
  { title: 'Monthly spending limit', category: 'Accounts', votes: 15, rice: [1, 70, 2],
    description: 'Warn me when I pass the food budget I set for the month.' },
  { title: 'Halal food filter', category: 'Menus', votes: 22, rice: [2, 90, 1.5],
    description: 'Show which restaurants serve halal meat.' },
  { title: 'Turn off promo notifications', category: 'Notifications', votes: 19, rice: [0.5, 100, 0.5],
    description: 'I only want alerts about my orders, not marketing.' },
  { title: 'Refund for missing items', category: 'Payments', votes: 25, rice: [2, 80, 4],
    description: 'Report a missing item and get the money back in the app instead of by email.' },
  { title: 'French language support', category: 'Accounts', votes: 12, rice: [1, 80, 5],
    description: 'Translate the screens to French for exchange students.' },
  { title: 'Reusable containers', category: 'Delivery', votes: 14, rice: [0.25, 50, 8],
    description: 'Return the box at any campus bin and get a small deposit back.' },
  { title: 'Cancel an order within a minute', category: 'Ordering', votes: 17,
    description: 'I tapped the wrong button and could not stop the order.' },
  { title: 'Dark mode', category: 'Accounts', votes: 20,
    description: 'The white screen is too bright at night.' },
  { title: 'Gift cards', category: 'Payments', votes: 6,
    description: 'Buy credit for a friend on their birthday.' },
  // These three repeat ideas above so the duplicates page has something to suggest.
  { title: 'Schedule a pickup time', category: 'Ordering', votes: 13,
    description: 'I want to order in the morning and have lunch ready at noon.' },
  { title: 'Use meal plan dollars to pay', category: 'Payments', votes: 11,
    description: 'My student card has meal plan money on it that I cannot spend here.' },
  { title: 'Filter menus by allergy', category: 'Menus', votes: 9,
    description: 'I have a nut allergy and cannot tell which dishes are safe.' },
];

const shipped = [
  { title: 'Reorder my last meal in one tap', category: 'Ordering', votes: 36, daysAgo: 52,
    description: 'I get the same burrito every week. Add everything to the cart again.',
    note: 'Past orders now have a Reorder button. It fills your cart with the same items and flags anything that has sold out.' },
  { title: 'Split the bill with friends', category: 'Payments', votes: 32, daysAgo: 37,
    description: 'When we order together, each person should pay their own share.',
    note: 'Choose Split at checkout and send a link. Each friend pays their share, and the kitchen starts once everyone has paid.' },
  { title: 'Notify me when food is ready', category: 'Notifications', votes: 39, daysAgo: 23,
    description: 'A push notification when the kitchen finishes my order.',
    note: 'You now get a push notification the moment your order is on the pickup shelf.' },
  { title: 'Save favourite restaurants', category: 'Ordering', votes: 23, daysAgo: 6,
    description: 'Keep a list of the places I like at the top.',
    note: 'Tap the star on any restaurant to pin it to the top of your home screen.' },
];

const comments = [
  ['Schedule an order for later', 'I have ten minutes between labs, so this would decide whether I eat lunch.'],
  ['Schedule an order for later', 'Even 15 minute slots would be enough.'],
  ['Pay with my meal plan', 'My parents already paid for the meal plan. I would order twice as often.'],
  ['Allergy filters on menus', 'Please include sesame too.'],
  ['Show wait times before I order', 'The noon rush at the Student Centre is impossible to guess.'],
  ['Drop-off notes for the courier', 'Bishops Hall has three doors and the courier always picks the locked one.'],
];

module.exports = { names, ideas, shipped, comments };
