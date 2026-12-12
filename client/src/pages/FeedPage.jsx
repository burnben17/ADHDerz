import PostList from '../components/PostList.jsx';

export default function FeedPage() {
  return (
    <div className="container feed-container">
      <div className="page-header">
        <h1>הפיד 📣</h1>
        <p>המקום לפלקס על ההישגים: ציונים, שיפורים ורגעים שאת/ה גאה בהם. ופרגנו אחד לשני 🔥</p>
      </div>
      <PostList withComposer emptyText="עוד אין פוסטים. תהיו הראשונים לשתף הישג!" />
    </div>
  );
}
