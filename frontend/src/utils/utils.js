export const isProblemDue = (p) => {
    if (!p.next_review) return false; 
    return new Date(p.next_review) <= new Date();
  };