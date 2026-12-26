import type { Activity } from '../types';
export const activities: Activity[] = [
 { id:'reading', title:'Reading adventure', summary:'Letters, words & sounds', intro:'Read slowly. You can listen, too.', icon:'book', questions:[
  {id:'r1',prompt:'Which word starts with the “m” sound?',stimulus:'m',choices:['Moon','Sun','Cat'],answer:0,feedback:'Moon starts with the same “m” sound.'},
  {id:'r2',prompt:'Choose the word that matches the picture.',stimulus:'🐈',spokenStimulus:'A picture of a cat',choices:['Dog','Cat','Cup'],answer:1,feedback:'The picture shows a cat.'},
  {id:'r3',prompt:'Listen or read: The red bird is on a branch. What color is the bird?',stimulus:'The red bird is on a branch.',choices:['Blue','Green','Red'],answer:2,feedback:'The bird is red.'}
 ]},
 { id:'focus', title:'Focus explorer', summary:'Patterns & gentle challenges', intro:'There is no timer. Take your time.', icon:'focus', questions:[
  {id:'f1',prompt:'Which shape comes next?',stimulus:'● △ ● △ ?',spokenStimulus:'Circle, triangle, circle, triangle. What comes next?',choices:['● Circle','■ Square','△ Triangle'],answer:0,feedback:'The circle and triangle repeat.'},
  {id:'f2',prompt:'Find the different symbol.',stimulus:'★ ★ ✿ ★',spokenStimulus:'Star, star, flower, star.',choices:['Star','Flower','All are the same'],answer:1,feedback:'The flower is different from the stars.'},
  {id:'f3',prompt:'What number is missing?',stimulus:'1   2   ?   4',spokenStimulus:'One, two, blank, four.',choices:['5','1','3'],answer:2,feedback:'Three comes after two.'}
 ]},
 { id:'feelings', title:'Feelings & comfort', summary:'Share what works for you', intro:'There are no right or wrong answers.', icon:'heart', questions:[
  {id:'s1',prompt:'How are you feeling today?',choices:['Calm','Excited','Tired','Not sure yet'],answer:null,feedback:'Thank you for sharing how you feel.'},
  {id:'s2',prompt:'When it feels too loud, what might help you?',choices:['A quiet space','Headphones','Ask a grown-up for help','Something else'],answer:null,feedback:'Everyone has different comfort needs.'},
  {id:'s3',prompt:'How would you like instructions to be given?',choices:['One step at a time','With a picture','Read out loud','A mix of these'],answer:null,feedback:'You know yourself best.'}
 ]}
];
