import React, { useState } from 'react';
import CustomerSimulator from './components/CustomerSimulator';
import AIDashboard from './components/AIDashboard';
import { Sparkles, Terminal } from 'lucide-react';
import './App.css';

// Initial high-fidelity pre-populated feedback database
const INITIAL_FEEDBACKS = [
  {
    id: 'f-init-1',
    rating: 5,
    tags: ['Delicious Food', 'Secure Packaging', 'Super Fast'],
    comment: 'The butter chicken was hot and the garlic naan was fresh. Delivered in less than 20 mins!',
    context: 'restaurant',
    timestamp: '18:12',
    sentiment: 'positive'
  },
  {
    id: 'f-init-2',
    rating: 1,
    tags: ['Cold/Stale Food', 'Spilled Packaging', 'Late Delivery'],
    comment: 'The curry spilled completely outside the box and soaked everything. It was freezing cold and took 55 minutes to arrive.',
    context: 'restaurant',
    timestamp: '18:15',
    sentiment: 'negative'
  },
  {
    id: 'f-init-3',
    rating: 5,
    tags: ['Fresh Produce', 'Delivered in 10m', 'All Items Found'],
    comment: 'Got my milk, bread, and coriander in 7 minutes flat. The Zepto delivery agent was polite too.',
    context: 'grocery',
    timestamp: '18:24',
    sentiment: 'positive'
  },
  {
    id: 'f-init-4',
    rating: 2,
    tags: ['Rotten Produce', 'Wrong substitution'],
    comment: 'The apples were completely bruised and soft. Also ordered diet coke but they substituted it with regular coke without asking.',
    context: 'grocery',
    timestamp: '18:30',
    sentiment: 'negative'
  },
  {
    id: 'f-init-5',
    rating: 5,
    tags: ['Perfect Temp', 'No Spills', 'Friendly Barista'],
    comment: 'Excellent hot latte. Lid was sealed tightly with green stopper, zero leaks. Perfect!',
    context: 'cafe',
    timestamp: '18:40',
    sentiment: 'positive'
  },
  {
    id: 'f-init-6',
    rating: 2,
    tags: ['Luke Warm/Cold', 'Lid Leaked'],
    comment: 'Half the coffee leaked into the bag because the cup lid was loose. It was also lukewarm when it got here.',
    context: 'cafe',
    timestamp: '18:45',
    sentiment: 'negative'
  },
  {
    id: 'f-init-7',
    rating: 5,
    tags: ['Clean Vehicle', 'Safe Driving', 'Polite Driver'],
    comment: 'Very polite Uber driver. Cab was spotless and AC was perfect. Smooth route.',
    context: 'ride',
    timestamp: '18:50',
    sentiment: 'positive'
  },
  {
    id: 'f-init-8',
    rating: 1,
    tags: ['Dirty Cab', 'Reckless Driving', 'Rude Behavior'],
    comment: 'Cab smelled strongly of smoke and had trash on the floor. Driver was driving way too fast, weaving in traffic. Avoid.',
    context: 'ride',
    timestamp: '19:02',
    sentiment: 'negative'
  },
  {
    id: 'f-init-9',
    rating: 4,
    tags: ['Delicious Food', 'Polite Rider'],
    comment: 'Food was excellent. Took a little longer than expected but the delivery boy was very apologetic.',
    context: 'restaurant',
    timestamp: '19:05',
    sentiment: 'positive'
  },
  {
    id: 'f-init-10',
    rating: 3,
    tags: ['Optimal Route'],
    comment: 'Driver was okay, but cab was a bit older and AC was weak. Got me there on time though.',
    context: 'ride',
    timestamp: '19:12',
    sentiment: 'neutral'
  },
  {
    id: 'f-init-11',
    rating: 5,
    tags: ['Delivered in 10m', 'Great Quality'],
    comment: 'Zepto is incredibly consistent. All items fresh, package arrived in 9 mins.',
    context: 'grocery',
    timestamp: '19:18',
    sentiment: 'positive'
  },
  {
    id: 'f-init-12',
    rating: 2,
    tags: ['Missing Items', 'Cold/Stale Food'],
    comment: 'My garlic bread was completely missing from the bag, and the main pasta was barely warm.',
    context: 'restaurant',
    timestamp: '19:22',
    sentiment: 'negative'
  },
  {
    id: 'f-init-13',
    rating: 4,
    tags: ['Piping Hot', 'Quick Brew'],
    comment: 'Good hot Americano. Prompt pickup counter.',
    context: 'cafe',
    timestamp: '19:28',
    sentiment: 'positive'
  },
  {
    id: 'f-init-14',
    rating: 5,
    tags: ['Safe Driving', 'Perfect AC'],
    comment: 'Wonderful driver, very steady and polite. Clean ride.',
    context: 'ride',
    timestamp: '19:32',
    sentiment: 'positive'
  },
  {
    id: 'f-init-15',
    rating: 3,
    tags: ['Spilled Packaging'],
    comment: 'Food tasted good but the packaging tape was broken and grease leaked onto the napkin.',
    context: 'restaurant',
    timestamp: '19:35',
    sentiment: 'neutral'
  }
];

function App() {
  const [feedbacks, setFeedbacks] = useState(INITIAL_FEEDBACKS);

  // Append new customer feedback submitted from Simulator
  const handleFeedbackSubmit = (newFeedback) => {
    setFeedbacks((prev) => [...prev, newFeedback]);
  };

  // Inject batch scenarios to simulate real-time operations
  const handleInjectScenario = (type) => {
    const brands = ['restaurant', 'grocery', 'cafe', 'ride'];
    const now = new Date();
    const newItems = [];

    if (type === 'perfect') {
      // 100 positive orders
      const compliments = {
        restaurant: ['Delicious Food', 'Secure Packaging', 'Super Fast', 'Polite Rider'],
        grocery: ['Fresh Produce', 'Delivered in 10m', 'All Items Found', 'Great Quality'],
        cafe: ['Perfect Temp', 'No Spills', 'Perfect Sweetness', 'Quick Brew', 'Friendly Barista'],
        ride: ['Clean Vehicle', 'Safe Driving', 'Polite Driver', 'Optimal Route', 'Perfect AC']
      };

      const comments = {
        restaurant: ['Perfect hot food, extremely fast!', 'Great taste, clean packaging.', 'Delighted with the service today.'],
        grocery: ['Super fresh fruits, arrived in 8 minutes!', 'Got everything I needed instantly.', 'Zepto is a lifesaver, amazing.'],
        cafe: ['Starbucks latte is perfect temperature.', 'Great service and speedy brew.', 'Custom options are exactly how I like it.'],
        ride: ['Driver was professional and the sedan was clean.', 'Fastest route taken, smooth ride.', 'Excellent AC and comfortable drive.']
      };

      for (let i = 0; i < 100; i++) {
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const brandCompliments = compliments[brand];
        const brandComments = comments[brand];
        
        // Pick 1 to 3 compliments
        const tags = [];
        const shuffled = [...brandCompliments].sort(() => 0.5 - Math.random());
        const tagCount = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < tagCount; j++) {
          tags.push(shuffled[j]);
        }

        // Random offset for timestamp
        const timeOffset = new Date(now.getTime() - Math.random() * 4 * 3600000);
        const timeString = timeOffset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        newItems.push({
          id: `f-mock-perf-${i}-${Math.random().toString(36).substr(2, 5)}`,
          rating: 5,
          tags,
          comment: Math.random() > 0.5 ? brandComments[Math.floor(Math.random() * brandComments.length)] : '',
          context: brand,
          timestamp: timeString,
          sentiment: 'positive'
        });
      }
    } else if (type === 'late') {
      // 60 late delivery feedbacks (ratings 1-3)
      const lateTags = {
        restaurant: 'Late Delivery',
        grocery: 'Very Late Delivery',
        cafe: 'Took Too Long',
        ride: 'Long Detour'
      };

      const complaints = {
        restaurant: ['Food arrived cold because it took 50 minutes.', 'Rider got lost. Food was delayed and stale.', 'Extremely slow delivery.'],
        grocery: ['Zepto took 40 minutes today. Unacceptable.', 'Very late. Ice cream was completely melted.', 'Delayed delivery, items late.'],
        cafe: ['Waited 30 minutes for a simple cup of coffee.', 'Service was dead slow today.', 'Brew took way too long, warm.'],
        ride: ['Driver went in the wrong direction, added 25 minutes.', 'Missed my meeting because driver took detour.', 'Long delay getting pick up.']
      };

      for (let i = 0; i < 60; i++) {
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const rating = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3 stars
        const tag = lateTags[brand];
        
        const tags = [tag];
        // maybe add a secondary tag
        if (rating === 1) {
          if (brand === 'restaurant') tags.push('Cold/Stale Food');
          if (brand === 'grocery') tags.push('Rotten Produce');
          if (brand === 'cafe') tags.push('Luke Warm/Cold');
          if (brand === 'ride') tags.push('Rude Behavior');
        }

        const timeOffset = new Date(now.getTime() - Math.random() * 2 * 3600000);
        const timeString = timeOffset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        newItems.push({
          id: `f-mock-late-${i}-${Math.random().toString(36).substr(2, 5)}`,
          rating,
          tags,
          comment: complaints[brand][Math.floor(Math.random() * complaints[brand].length)],
          context: brand,
          timestamp: timeString,
          sentiment: rating === 3 ? 'neutral' : 'negative'
        });
      }
    } else if (type === 'spill') {
      // 40 packaging/spillage issues
      const spillTags = {
        restaurant: 'Spilled Packaging',
        grocery: 'Damaged Packaging',
        cafe: 'Lid Leaked',
        ride: 'Dirty Cab'
      };

      const complaints = {
        restaurant: ['Curry leaked completely inside the carrier bag.', 'Soup box was crushed, messy spill.', 'Packaging was torn and food fell out.'],
        grocery: ['A carton of eggs was broken, egg wash everywhere.', 'Flour bag burst and covered all groceries.', 'Zepto paper bag broke.'],
        cafe: ['Hot coffee spilled through the lid, burnt my hand.', 'Cup leaked, cup holder was soaked.', 'Starbucks lid came off.'],
        ride: ['Cab was dirty and seats were sticky.', 'Stained interior. Smells awful.', 'Messy seats, dirt on carpets.']
      };

      for (let i = 0; i < 40; i++) {
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const rating = Math.floor(Math.random() * 2) + 1; // 1 or 2 stars
        const tag = spillTags[brand];

        const timeOffset = new Date(now.getTime() - Math.random() * 1 * 3600000);
        const timeString = timeOffset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        newItems.push({
          id: `f-mock-spill-${i}-${Math.random().toString(36).substr(2, 5)}`,
          rating,
          tags: [tag],
          comment: complaints[brand][Math.floor(Math.random() * complaints[brand].length)],
          context: brand,
          timestamp: timeString,
          sentiment: 'negative'
        });
      }
    }

    setFeedbacks((prev) => [...prev, ...newItems]);
  };

  const handleClearAll = () => {
    // Reverts to the initial 15 feedbacks for demonstration, rather than fully blank
    setFeedbacks(INITIAL_FEEDBACKS);
  };

  return (
    <div className="app-container">
      {/* Global Executive Header */}
      <header className="app-header">
        <div className="app-title-section">
          <h1>
            IFFS Prototype Simulator
          </h1>
          <p>Instant Frictionless Feedback System: validation of low-friction user experience hypotheses</p>
        </div>
        <div className="header-badges">
          <span className="app-badge">
            <Sparkles size={12} />
            <span>AI Aggregator Enabled</span>
          </span>
        </div>
      </header>

      {/* Main Split Grid */}
      <main className="main-grid">
        
        {/* Left Side: Interactive Mobile Device */}
        <section className="column-left">
          <div style={{ position: 'sticky', top: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={14} className="text-violet" /> Customer Touchpoint Simulator
            </h3>
            <CustomerSimulator onFeedbackSubmit={handleFeedbackSubmit} />
          </div>
        </section>

        {/* Right Side: Executive BI Dashboard */}
        <section className="column-right">
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} className="text-violet" /> Corporate Dashboard & Real-Time aggregation
          </h3>
          <AIDashboard 
            feedbacks={feedbacks} 
            onInjectScenario={handleInjectScenario}
            onClearAll={handleClearAll}
          />
        </section>

      </main>

      {/* Page Footer */}
      <footer style={{ marginTop: '64px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <span>IFFS Prototype — Built for User Testing Validation</span>
        <span>Google DeepMind Pair Programming Partner</span>
      </footer>
    </div>
  );
}

export default App;
