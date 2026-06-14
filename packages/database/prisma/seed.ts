import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Users ──────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 10);
  const memberPassword = await bcrypt.hash('member123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@marginalia.com' },
    update: {},
    create: {
      email: 'admin@marginalia.com',
      name: 'Admin',
      passwordHash: adminPassword,
      role: 'ADMIN',
      points: 9999,
    },
  });

  const members = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        email: 'alice@example.com',
        name: 'Alice',
        passwordHash: memberPassword,
        points: 250,
        totalSpent: 45.50,
      },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        email: 'bob@example.com',
        name: 'Bob',
        passwordHash: memberPassword,
        points: 120,
        totalSpent: 20.00,
      },
    }),
    prisma.user.upsert({
      where: { email: 'charlie@example.com' },
      update: {},
      create: {
        email: 'charlie@example.com',
        name: 'Charlie',
        passwordHash: memberPassword,
        points: 50,
      },
    }),
  ]);

  console.log(`  ✓ ${1 + members.length} users created`);

  // ── Books ───────────────────────────────────────────────
  const booksData = [
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '978-0-7432-7356-5',
      category: 'Fiction',
      subCategory: 'Classic',
      description:
        'A story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan, of lavish parties on Long Island at a time when the New York Times noted "ecstasy mingled with wonder."',
      pageCount: 180,
      publishedYear: 1925,
      isForSale: true,
      salePrice: 12.99,
      isForBorrow: true,
      totalCopies: 3,
      availableCopies: 2,
      quotes: [
        { content: 'So we beat on, boats against the current, borne back ceaselessly into the past.', pageNo: 180 },
        { content: 'Gatsby believed in the green light, the orgastic future that year by year recedes before us.', pageNo: 180 },
      ],
    },
    {
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      isbn: '978-0-06-112008-4',
      category: 'Fiction',
      subCategory: 'Classic',
      description:
        'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it, told through the eyes of Scout Finch.',
      pageCount: 281,
      publishedYear: 1960,
      isForSale: true,
      salePrice: 14.99,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 1,
      quotes: [
        { content: 'You never really understand a person until you consider things from his point of view... until you climb into his skin and walk around in it.', pageNo: 30 },
        { content: 'The one thing that doesn\'t abide by majority rule is a person\'s conscience.', pageNo: 105 },
      ],
    },
    {
      title: 'Atomic Habits',
      author: 'James Clear',
      isbn: '978-0-7352-1129-2',
      category: 'Non-Fiction',
      subCategory: 'Self-Help',
      description:
        'An easy and proven way to build good habits and break bad ones. James Clear reveals practical strategies that will teach you exactly how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
      pageCount: 320,
      publishedYear: 2018,
      isForSale: true,
      salePrice: 16.99,
      isForBorrow: true,
      totalCopies: 4,
      availableCopies: 3,
      quotes: [
        { content: 'You do not rise to the level of your goals. You fall to the level of your systems.', pageNo: 27 },
        { content: 'Every action you take is a vote for the type of person you wish to become.', pageNo: 38 },
      ],
    },
    {
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '978-0-441-17271-9',
      category: 'Science Fiction',
      subCategory: 'Epic',
      description:
        'Set on the desert planet Arrakis, Dune is the story of Paul Atreides and his destiny amid political intrigue, ecology, and mysticism.',
      pageCount: 688,
      publishedYear: 1965,
      isForSale: true,
      salePrice: 18.99,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 1,
      quotes: [
        { content: 'Fear is the mind-killer. Fear is the little-death that brings total obliteration.', pageNo: 8 },
        { content: 'I must not fear. Fear is the mind-killer.', pageNo: 8 },
      ],
    },
    {
      title: 'The Little Prince',
      author: 'Antoine de Saint-Exupéry',
      isbn: '978-0-15-601219-5',
      category: 'Fiction',
      subCategory: 'Philosophy',
      description:
        'A pilot stranded in the desert meets a young prince from a distant asteroid, who teaches him what is essential in life.',
      pageCount: 96,
      publishedYear: 1943,
      isForSale: true,
      salePrice: 9.99,
      isForBorrow: true,
      totalCopies: 3,
      availableCopies: 3,
      quotes: [
        { content: 'And now here is my secret, a very simple secret: It is only with the heart that one can see rightly; what is essential is invisible to the eye.', pageNo: 63 },
        { content: 'All grown-ups were once children... but only few of them remember it.', pageNo: 22 },
      ],
    },
    {
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      isbn: '978-0-06-231609-7',
      category: 'Non-Fiction',
      subCategory: 'History',
      description:
        'A groundbreaking narrative of humanity\'s creation and evolution that explores how we came to dominate the planet.',
      pageCount: 464,
      publishedYear: 2015,
      isForSale: true,
      salePrice: 15.99,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 2,
      quotes: [],
    },
    {
      title: 'The Psychology of Money',
      author: 'Morgan Housel',
      isbn: '978-0-85719-768-9',
      category: 'Non-Fiction',
      subCategory: 'Finance',
      description:
        'Timeless lessons on wealth, greed, and happiness doing well with money isn\'t necessarily about what you know—it\'s about how you behave.',
      pageCount: 256,
      publishedYear: 2020,
      isForSale: true,
      salePrice: 14.99,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 2,
      quotes: [
        { content: 'Doing well with money has a little to do with how smart you are and a lot to do with how you behave.', pageNo: 1 },
      ],
    },
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      isbn: '978-0-547-92822-7',
      category: 'Fantasy',
      subCategory: 'Adventure',
      description:
        'Bilbo Baggins, a respectable hobbit who lives in a hole in the ground, is swept into an unexpected adventure when the wizard Gandalf and a company of dwarves arrive at his door.',
      pageCount: 310,
      publishedYear: 1937,
      isForSale: true,
      salePrice: 14.99,
      isForBorrow: true,
      totalCopies: 3,
      availableCopies: 2,
      quotes: [
        { content: 'In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole... it was a hobbit-hole, and that means comfort.', pageNo: 1 },
      ],
    },
    {
      title: 'Deep Work',
      author: 'Cal Newport',
      isbn: '978-1-4555-8669-1',
      category: 'Non-Fiction',
      subCategory: 'Productivity',
      description:
        'Rules for focused success in a distracted world. Deep work is the ability to focus without distraction on a cognitively demanding task.',
      pageCount: 304,
      publishedYear: 2016,
      isForSale: true,
      salePrice: 13.99,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 2,
      quotes: [],
    },
    {
      title: 'The Catcher in the Rye',
      author: 'J.D. Salinger',
      isbn: '978-0-316-76948-0',
      category: 'Fiction',
      subCategory: 'Coming of Age',
      description:
        'The story of Holden Caulfield\'s experiences in New York City after being expelled from prep school, a classic of teenage angst and alienation.',
      pageCount: 234,
      publishedYear: 1951,
      isForSale: false,
      salePrice: null,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 2,
      quotes: [],
    },
    {
      title: '1984',
      author: 'George Orwell',
      isbn: '978-0-452-28423-4',
      category: 'Fiction',
      subCategory: 'Dystopian',
      description:
        'A dystopian novel set in a totalitarian society ruled by Big Brother, exploring themes of surveillance, truth, and individuality.',
      pageCount: 328,
      publishedYear: 1949,
      isForSale: true,
      salePrice: 11.99,
      isForBorrow: true,
      totalCopies: 3,
      availableCopies: 2,
      quotes: [
        { content: 'Big Brother is watching you.', pageNo: 3 },
        { content: 'War is peace. Freedom is slavery. Ignorance is strength.', pageNo: 5 },
      ],
    },
    {
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      isbn: '978-0-06-250217-4',
      category: 'Fiction',
      subCategory: 'Philosophy',
      description:
        'The story of Santiago, an Andalusian shepherd boy who dreams of traveling the world in search of a treasure buried near the Pyramids.',
      pageCount: 208,
      publishedYear: 1988,
      isForSale: true,
      salePrice: 13.99,
      isForBorrow: true,
      totalCopies: 2,
      availableCopies: 2,
      quotes: [
        { content: 'And, when you want something, all the universe conspires in helping you to achieve it.', pageNo: 22 },
      ],
    },
  ];

  const createdBooks = [];
  for (const bookData of booksData) {
    const { quotes: bookQuotes, ...bookFields } = bookData;

    const book = await prisma.book.upsert({
      where: { isbn: bookFields.isbn || 'no-isbn' },
      update: {},
      create: {
        ...bookFields,
        availableCopies: bookFields.totalCopies,
      },
    });

    // Create quotes for each book
    if (bookQuotes.length > 0) {
      // Remove old quotes first to re-seed cleanly
      await prisma.quote.deleteMany({ where: { bookId: book.id } });
      for (const q of bookQuotes) {
        await prisma.quote.create({
          data: {
            bookId: book.id,
            content: q.content,
            pageNo: q.pageNo,
            addedBy: admin.id,
          },
        });
      }
    }

    createdBooks.push(book);
  }

  console.log(`  ✓ ${createdBooks.length} books created`);
  console.log(`  ✓ Quotes added`);

  // ── Borrows ─────────────────────────────────────────────
  // Alice has borrowed Dune (overdue)
  const duneBook = createdBooks.find(b => b.title === 'Dune')!;
  const gatsbyBook = createdBooks.find(b => b.title === 'The Great Gatsby')!;
  const hobbitBook = createdBooks.find(b => b.title === 'The Hobbit')!;

  const pastDueDate = new Date();
  pastDueDate.setDate(pastDueDate.getDate() - 5);

  await prisma.borrow.create({
    data: {
      userId: members[0].id,
      bookId: duneBook.id,
      dueDate: pastDueDate,
      status: 'OVERDUE',
      overdueDays: 5,
      overdueFine: 2.50,
    },
  });

  const dueSoonDate = new Date();
  dueSoonDate.setDate(dueSoonDate.getDate() + 1);

  await prisma.borrow.create({
    data: {
      userId: members[0].id,
      bookId: gatsbyBook.id,
      dueDate: dueSoonDate,
    },
  });

  // Bob has borrowed The Hobbit (returned)
  const returnedDate = new Date();
  returnedDate.setDate(returnedDate.getDate() - 10);

  await prisma.borrow.create({
    data: {
      userId: members[1].id,
      bookId: hobbitBook.id,
      dueDate: new Date(returnedDate.getTime() + 14 * 86400000),
      returnedAt: returnedDate,
      status: 'RETURNED',
    },
  });

  console.log('  ✓ Borrow records created');

  // ── Reviews ─────────────────────────────────────────────
  const atomicBook = createdBooks.find(b => b.title === 'Atomic Habits')!;

  await prisma.review.create({
    data: {
      userId: members[0].id,
      bookId: duneBook.id,
      rating: 5,
      title: 'A masterpiece of science fiction',
      content:
        'Dune is one of the most immersive books I have ever read. Herbert builds a world so rich and complex that you can almost feel the desert heat. The political intrigue, the ecology, the mysticism — every layer is meticulously crafted. A must-read for any sci-fi fan.',
      status: 'APPROVED',
      reviewedAt: new Date(),
    },
  });

  await prisma.review.create({
    data: {
      userId: members[1].id,
      bookId: atomicBook.id,
      rating: 4,
      title: 'Life-changing habits framework',
      content:
        'James Clear provides a practical, well-researched system for building habits. The concept of habit stacking and the 1% improvement rule really resonated with me. Would recommend to anyone looking to make lasting changes.',
      status: 'PENDING',
    },
  });

  await prisma.review.create({
    data: {
      userId: members[2].id,
      bookId: gatsbyBook.id,
      rating: 4,
      title: 'The American Dream, deconstructed',
      content:
        'Fitzgerald\'s prose is beautiful and haunting. The story of Gatsby is a tragic meditation on wealth, love, and the impossibility of recapturing the past. Each re-reading reveals new layers.',
      status: 'APPROVED',
      reviewedAt: new Date(),
    },
  });

  console.log('  ✓ Reviews created');

  // ── Book Club Picks ─────────────────────────────────────
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  await prisma.bookClubPick.upsert({
    where: {
      bookId_month_year: {
        bookId: duneBook.id,
        month: currentMonth,
        year: currentYear,
      },
    },
    update: {
      meetingDate: new Date(now.getFullYear(), now.getMonth(), 28, 19, 0, 0),
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      description:
        'This month we\'ll dive into the desert planet of Arrakis. Join us for a lively discussion of politics, ecology, and the hero\'s journey in Herbert\'s magnum opus.',
    },
    create: {
      bookId: duneBook.id,
      month: currentMonth,
      year: currentYear,
      meetingDate: new Date(now.getFullYear(), now.getMonth(), 28, 19, 0, 0),
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      description:
        'This month we\'ll dive into the desert planet of Arrakis. Join us for a lively discussion of politics, ecology, and the hero\'s journey in Herbert\'s magnum opus.',
    },
  });

  // Next month's pick
  const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
  const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;
  const nextMonthMeeting = new Date(nextYear, nextMonth - 1, 25, 19, 0, 0);

  await prisma.bookClubPick.upsert({
    where: {
      bookId_month_year: {
        bookId: gatsbyBook.id,
        month: nextMonth,
        year: nextYear,
      },
    },
    update: {
      meetingDate: nextMonthMeeting,
      meetingLink: 'https://zoom.us/j/123456789',
      description:
        'Exploring Fitzgerald\'s classic tale of wealth, love, and the American Dream. Bring your thoughts on the green light!',
    },
    create: {
      bookId: gatsbyBook.id,
      month: nextMonth,
      year: nextYear,
      meetingDate: nextMonthMeeting,
      meetingLink: 'https://zoom.us/j/123456789',
      description:
        'Exploring Fitzgerald\'s classic tale of wealth, love, and the American Dream. Bring your thoughts on the green light!',
    },
  });

  console.log('  ✓ Book Club picks created');

  // ── Payments ────────────────────────────────────────────
  await prisma.payment.create({
    data: {
      userId: members[0].id,
      amount: 45.50,
      screenshotUrl: '/uploads/payment_alice_1.png',
      status: 'APPROVED',
      reviewedAt: new Date(),
      pointsAwarded: 50,
    },
  });

  await prisma.payment.create({
    data: {
      userId: members[1].id,
      amount: 20.00,
      screenshotUrl: '/uploads/payment_bob_1.png',
      status: 'PENDING',
    },
  });

  console.log('  ✓ Payment records created');

  // ── Book Requests ───────────────────────────────────────
  await prisma.bookRequest.create({
    data: {
      userId: members[2].id,
      title: 'The Name of the Wind',
      author: 'Patrick Rothfuss',
      note: 'I heard great things about this fantasy series!',
    },
  });

  await prisma.bookRequest.create({
    data: {
      userId: members[0].id,
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt',
      isAudiobook: true,
    },
  });

  console.log('  ✓ Book requests created');

  console.log('');
  console.log('✅ Seed complete!');
  console.log('');
  console.log('📋 Test accounts:');
  console.log('   Admin:   admin@marginalia.com / admin123');
  console.log('   Alice:   alice@example.com / member123');
  console.log('   Bob:     bob@example.com / member123');
  console.log('   Charlie: charlie@example.com / member123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
