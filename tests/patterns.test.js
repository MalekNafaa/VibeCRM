const { RecordFactory } = require('../patterns/RecordFactory');
const {
  ScoreCalculator,
  FastTrackStrategy,
  StandardStrategy,
} = require('../patterns/LeadScoringStrategy');

// ---- Factory Method Tests ----

describe('RecordFactory (Factory Method)', () => {
  test('creates a Lead with correct fields', () => {
    const lead = RecordFactory.create('Lead', {
      name: 'Alice',
      email: 'alice@example.com',
      company: 'Acme',
      phone: '123',
    });

    expect(lead.type).toBe('Lead');
    expect(lead.name).toBe('Alice');
    expect(lead.email).toBe('alice@example.com');
    expect(lead.company).toBe('Acme');
    expect(lead.status).toBe('New');
    expect(lead.id).toBeDefined();
    expect(lead.createdAt).toBeDefined();
  });

  test('creates an Opportunity with correct fields', () => {
    const opp = RecordFactory.create('Opportunity', {
      name: 'Bob',
      email: 'bob@example.com',
      value: 5000,
    });

    expect(opp.type).toBe('Opportunity');
    expect(opp.value).toBe(5000);
    expect(opp.stage).toBe('Prospecting');
  });

  test('throws on unknown record type', () => {
    expect(() => RecordFactory.create('Unknown', {})).toThrow(
      'RecordFactory: unknown record type "Unknown"'
    );
  });
});

// ---- Strategy Pattern Tests ----

describe('LeadScoringStrategy (Strategy Pattern)', () => {
  const baseLead = {
    name: 'Test',
    email: 'test@example.com',
    company: 'Acme',
    phone: '123',
    createdAt: new Date().toISOString(),
  };

  test('FastTrackStrategy scores a complete lead at 100', () => {
    const calculator = new ScoreCalculator(new FastTrackStrategy());
    const score = calculator.execute(baseLead);
    expect(score).toBe(100);
  });

  test('FastTrackStrategy scores a minimal lead at 50', () => {
    const calculator = new ScoreCalculator(new FastTrackStrategy());
    const score = calculator.execute({ name: 'Min', email: '', company: '', phone: '' });
    expect(score).toBe(50);
  });

  test('StandardStrategy scores a complete recent lead at 90', () => {
    const calculator = new ScoreCalculator(new StandardStrategy());
    const score = calculator.execute(baseLead);
    expect(score).toBe(90);
  });

  test('strategies are swappable at runtime', () => {
    const calculator = new ScoreCalculator(new FastTrackStrategy());
    const fastScore = calculator.execute(baseLead);

    calculator.setStrategy(new StandardStrategy());
    const stdScore = calculator.execute(baseLead);

    expect(fastScore).not.toBe(stdScore);
  });
});
