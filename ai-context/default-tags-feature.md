# Default tags

The user selected ten default expense tags with specified SF Symbols and colors. Database initialization adds them once, preserves existing expense associations, and fills missing appearance fields for existing tags with matching names. Developer fixtures remain isolated and replace their own tag data.

Implementation is in progress. Verify migration with existing and fresh databases, display in Expenses, Insights and tag selection, and simulator and physical-device appearance before marking complete. User editing of tag appearance remains future work.
