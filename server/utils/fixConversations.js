const Conversation = require('../models/conversation');
const Request = require('../models/request');

// רץ פעם אחת בכל עליית שרת (בטוח להריץ שוב ושוב):
// 1. מוחק את האינדקס הישן והשבור (unique על participants), שגרם ל-Server error
//    כשמשתמש שכבר יש לו שיחה אישר בקשה ממשתמש נוסף.
// 2. משלים pairKey לשיחות ישנות.
// 3. יוצר שיחות חסרות לבקשות שאושרו אבל השיחה שלהן לא נוצרה בגלל הבאג.
async function fixConversations() {
  const collection = Conversation.collection;

  const indexes = await collection.indexes().catch(() => []);
  const broken = indexes.find((i) => i.unique && i.key && i.key.participants && Object.keys(i.key).length === 1);
  if (broken) {
    await collection.dropIndex(broken.name);
    console.log('[fixConversations] dropped broken unique index', broken.name);
  }

  const missingKey = await collection.find({ pairKey: { $exists: false } }).toArray();
  for (const c of missingKey) {
    await collection.updateOne(
      { _id: c._id },
      { $set: { pairKey: Conversation.pairKeyOf(c.participants[0], c.participants[1]) } }
    );
  }

  await Conversation.syncIndexes();

  const accepted = await Request.find({ status: 'accepted' }).select('fromUserId toUserId').lean();
  let created = 0;
  for (const r of accepted) {
    const key = Conversation.pairKeyOf(r.fromUserId, r.toUserId);
    if (!(await Conversation.exists({ pairKey: key }))) {
      await Conversation.findOrCreateForPair(r.fromUserId, r.toUserId);
      created++;
    }
  }
  if (created) console.log(`[fixConversations] created ${created} missing conversation(s)`);
}

module.exports = { fixConversations };
