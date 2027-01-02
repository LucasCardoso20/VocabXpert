import type { ReadingText } from "./types.js";

type Level = ReadingText["level"];
type Question = [question: string, correct: string, ...wrong: string[]];

function text(
  interest: string,
  level: Level,
  title: string,
  paragraphs: string[],
  questions: Question[]
): ReadingText {
  return {
    id: `en-${interest}-${level.toLowerCase()}`,
    language: "en",
    level,
    interest,
    title,
    paragraphs,
    questions: questions.map(([question, ...options]) => ({ question, options })),
  };
}

/**
 * Textos iniciais de inglês, escritos para o app: um por interesse e nível.
 * Em cada pergunta, a primeira opção é a correta. O servidor embaralha ao enviar.
 */
export const ENGLISH_TEXTS: ReadingText[] = [
  // Séries
  text("tv_series", "BEGINNER", "One More Episode", [
    "Julia loves TV series. Every night, she sits on the sofa with her brother, Ben. They make popcorn and turn off the lights.",
    "Tonight they are watching a story about a detective. She is looking for a lost painting. At ten o'clock, the episode ends. \"One more?\" asks Ben. Julia looks at the clock. She works tomorrow, but she wants to know the end. \"Okay,\" she says. \"But only one!\"",
  ], [
    ["What is the series about?", "A detective", "A doctor", "A family on holiday"],
    ["What do Julia and Ben eat?", "Popcorn", "Pizza", "Ice cream"],
    ["Why does Julia look at the clock?", "She has to work the next day", "She is waiting for a friend", "The clock is broken"],
  ]),
  text("tv_series", "INTERMEDIATE", "The Spoiler", [
    "Marcos had avoided the internet for three days. The last episode of his favourite series had come out on Friday, but he was travelling for work and couldn't watch it until Monday.",
    "On Monday morning, he got into the lift with two people from the office. \"I can't believe the captain was the thief all along!\" one of them said. Marcos closed his eyes. Three days of effort had disappeared in ten seconds.",
    "That night he watched the episode anyway. To his surprise, he enjoyed it. Because he already knew the ending, he noticed small clues that he would normally have missed.",
  ], [
    ["Why didn't Marcos watch the episode on Friday?", "He was away for work", "His internet wasn't working", "He had forgotten about it"],
    ["How did he find out the ending?", "He heard a conversation in the lift", "He read it on a website", "A friend sent him a message"],
    ["Why did he enjoy the episode in the end?", "He noticed clues he would usually miss", "The ending was different from what he had heard", "He watched it with his colleagues"],
  ]),
  text("tv_series", "ADVANCED", "All at Once or Week by Week?", [
    "When streaming services began releasing entire seasons in a single day, the weekly wait seemed destined to vanish. Viewers embraced the freedom to set their own pace, and the word \"binge\" shed much of its negative flavour.",
    "Yet the old model has proved surprisingly resilient. An episode a week gives audiences time to speculate, argue and build theories together, turning a series into a shared event rather than a private marathon. It also keeps a title in the public conversation for months instead of a weekend.",
    "Neither approach is inherently superior. A tightly plotted thriller may lose its grip when it is stretched over two months, whereas a slow, layered drama often benefits from the silence between episodes. Perhaps the real question is not how quickly we can watch, but how long we want a story to stay with us.",
  ], [
    ["According to the text, what is one advantage of weekly episodes?", "They give viewers time to discuss and speculate", "They are cheaper to produce", "They allow for longer seasons"],
    ["What does \"resilient\" suggest about the weekly model?", "It has survived despite the changes", "It has become impossible to sustain", "It is popular only with older viewers"],
    ["What is the author's view of the two approaches?", "Each one suits different kinds of stories", "Releasing everything at once is clearly better", "Both are likely to disappear"],
  ]),

  // Futebol
  text("football", "BEGINNER", "The Sunday Game", [
    "Every Sunday, Leo plays football in the park with his friends. He wears a blue shirt and old shoes. His team is not very good, but they always have fun.",
    "Today it is raining, and the grass is wet. Leo runs to the ball and falls. Everybody laughs, and Leo laughs too. Five minutes later, he scores a goal. His friends run to him and shout his name. Now his shirt is brown, but he is very happy.",
  ], [
    ["When does Leo play football?", "On Sundays", "On Saturdays", "Every day"],
    ["What is the weather like today?", "It is raining", "It is sunny", "It is snowing"],
    ["Why is Leo happy at the end?", "He scores a goal", "He has new shoes", "The game is cancelled"],
  ]),
  text("football", "INTERMEDIATE", "The Substitute Goalkeeper", [
    "Nina had been a substitute for the whole season. She trained harder than anyone, but the coach always chose the same goalkeeper, and Nina watched every match from the bench.",
    "In the final, ten minutes before the end, the first goalkeeper hurt her hand. Nina's legs were shaking as she put on her gloves. The score was 1–1, and soon the match went to penalties.",
    "She saved the first one and missed the next three. Then she remembered that the last player had looked at the left corner. Nina jumped left and felt the ball hit her fingers. She doesn't remember much after that, only the noise.",
  ], [
    ["Why did Nina enter the match?", "The first goalkeeper was injured", "The coach was angry with the team", "She had asked to play"],
    ["How was the match decided?", "By penalties", "By a goal in the last minute", "By extra time only"],
    ["How did Nina guess where the last ball would go?", "She noticed where the player had looked", "The coach gave her a signal", "She had played against that girl before"],
  ]),
  text("football", "ADVANCED", "Can a Screen Be Fair?", [
    "Few innovations have divided football supporters as sharply as video refereeing. Its promise was simple: clear mistakes would be corrected, and matches would no longer be settled by something the referee had failed to see.",
    "In practice, technology has relocated the controversy rather than eliminated it. An offside line can be drawn with remarkable precision, but whether a defender's arm was in a \"natural position\" remains a matter of interpretation. Slow motion may even mislead, making an accidental touch look deliberate.",
    "There is also an emotional cost. Players now hesitate before celebrating, and fans in the stadium often wait without knowing what is being reviewed. Supporters of the system reply that a delayed celebration is a small price to pay for a just result. The debate, like the game, shows no sign of ending.",
  ], [
    ["What does the author mean by saying technology has \"relocated\" the controversy?", "People still argue, but about different things", "Arguments now happen outside the stadium", "There is nothing left to argue about"],
    ["Why can slow motion be a problem?", "It can make an accident look intentional", "It makes the match too long", "It is not precise enough to show offside"],
    ["What do supporters of the system say about delayed celebrations?", "They are acceptable if the result is fair", "They make the game more exciting", "They hardly ever happen"],
  ]),

  // Vôlei
  text("volleyball", "BEGINNER", "Volleyball on the Beach", [
    "Carla is on holiday with her cousins. In the morning, they walk to the beach. They have a yellow ball and a net.",
    "There are two players on each team. Carla plays with her cousin Rita. Rita is tall and jumps very high. Carla is short, but she runs fast. The sun is hot and the sand is hot too! After the game, they swim in the sea and drink cold water. \"Let's play again tomorrow,\" says Rita.",
  ], [
    ["Where do they play?", "On the beach", "At school", "In a park"],
    ["How many players are on each team?", "Two", "Four", "Six"],
    ["What do they do after the game?", "They swim in the sea", "They go to a restaurant", "They sleep"],
  ]),
  text("volleyball", "INTERMEDIATE", "The Quiet Captain", [
    "When the coach announced that Hana would be the new captain, some players were surprised. Captains usually shout and give orders. Hana hardly ever raised her voice.",
    "In the first match, the team lost the opening set badly. During the break, everyone started blaming each other. Hana waited until they had finished. \"We're all looking at the scoreboard,\" she said. \"Let's just look at the next ball.\"",
    "They didn't win that day, but they played much better. After the match, a younger player told her, \"When you speak, we listen, because you don't speak all the time.\"",
  ], [
    ["Why were some players surprised?", "Hana was quiet, unlike most captains", "Hana was new to the team", "Hana didn't want to be captain"],
    ["What did Hana want the team to do?", "Concentrate on the next ball", "Watch the scoreboard", "Change their positions"],
    ["What happened in the match?", "They lost, but they improved", "They won the last two sets", "The match was stopped"],
  ]),
  text("volleyball", "ADVANCED", "The Player Who Cannot Attack", [
    "Watch a volleyball match for the first time and you will probably wonder why one player wears a different colour. That player is the libero, a defensive specialist introduced internationally in 1998.",
    "The role comes with curious restrictions. A libero may not block, and may not complete an attack when the ball is entirely above the height of the net. In exchange, the libero can replace any back-row player without using up one of the team's substitutions.",
    "The position reshaped the sport. Rallies grew longer, and players who had been dismissed as too short suddenly became indispensable. It is a reminder that a well-designed rule does not merely limit a game; it can open it to talents that had previously gone unnoticed.",
  ], [
    ["Why does the libero wear a different colour?", "To be identified as a defensive specialist", "Because the libero is the captain", "To confuse the other team"],
    ["What effect did the position have on shorter players?", "It made them extremely valuable", "It excluded them from the sport", "It forced them to learn to block"],
    ["What is the author's main conclusion?", "Good rules can create new opportunities", "Volleyball has too many restrictions", "Long rallies make matches boring"],
  ]),

  // Basquete
  text("basketball", "BEGINNER", "Tom's First Basket", [
    "Tom is ten years old, and he is new in the basketball team. The other boys are tall. Tom is small, and he is nervous.",
    "On Monday, he throws the ball ten times. He misses ten times. His coach smiles and says, \"Bend your knees and look at the basket.\" Tom goes home and practises with his sister every afternoon. On Friday, he throws the ball again. This time, it goes in! His coach claps, and Tom wants to call his sister.",
  ], [
    ["Why is Tom nervous?", "He is new and small", "He is late", "He lost his ball"],
    ["Who helps Tom at home?", "His sister", "His father", "His coach"],
    ["What happens on Friday?", "Tom makes a basket", "Tom misses again", "Tom leaves the team"],
  ]),
  text("basketball", "INTERMEDIATE", "A Game Invented Indoors", [
    "In the winter of 1891, a teacher called James Naismith had a problem. His students in Massachusetts were bored with indoor exercise, and it was too cold to play outside.",
    "He decided to create a new game. He fixed two peach baskets to a balcony, one at each end of the gym, and gave the students a football. At first, the baskets still had a bottom, so someone had to climb up and get the ball after each point!",
    "Naismith wrote thirteen rules. One of them said that players could not run with the ball, which is still true today. His simple solution for a cold winter became one of the most popular sports in the world.",
  ], [
    ["Why did Naismith invent the game?", "His students needed an interesting indoor activity", "He wanted to become famous", "The school had no football"],
    ["What was the problem with the first baskets?", "The ball stayed inside them", "They were too big", "They broke very easily"],
    ["Which early rule is still used?", "You can't run while holding the ball", "You must play with a football", "Only students can play"],
  ]),
  text("basketball", "ADVANCED", "The Line That Changed Everything", [
    "For decades, basketball belonged to the giants. The closer you stood to the basket, the better your chances, and teams built their strategies around players who could dominate that crowded space.",
    "The three-point line, adopted by the NBA in 1979, was initially regarded as little more than a gimmick. Coaches distrusted it, and few players bothered to practise from that distance. It took a generation, and a good deal of statistical analysis, for teams to grasp the arithmetic: a shot worth fifty per cent more can be missed considerably more often and still pay off.",
    "Today, even the tallest players are expected to shoot from afar. Admirers praise the spacing and speed of the modern game, while critics lament that every team now plays alike. Both may be right. Efficiency, once discovered, tends to be contagious.",
  ], [
    ["How was the three-point line first received?", "With scepticism", "With great enthusiasm", "With complete indifference from the league"],
    ["Why did teams eventually embrace long shots?", "The extra value makes up for more misses", "They are easier than short shots", "The rules began to forbid close shots"],
    ["What do critics complain about?", "Teams have become too similar", "The game has become too slow", "Tall players no longer get chosen"],
  ]),

  // Livros
  text("books", "BEGINNER", "The Little Library", [
    "There is a small library on Green Street. Mr. Hall works there. He has white hair and a big smile.",
    "Every Saturday, a girl called Amy visits the library. She is seven. Today she wants a book about the sea. Mr. Hall gives her a blue book with a whale on it. Amy sits on the floor and reads. She reads for two hours! Then her mother comes. \"Time to go home,\" she says. \"Can I take the whale with me?\" asks Amy. Mr. Hall laughs. \"Yes, for two weeks.\"",
  ], [
    ["What does Amy want to read about?", "The sea", "Horses", "Space"],
    ["How long does Amy read?", "Two hours", "Ten minutes", "All day"],
    ["What does Amy take home?", "A book", "A real whale", "A picture of Mr. Hall"],
  ]),
  text("books", "INTERMEDIATE", "Notes in the Margin", [
    "Daniel bought an old novel at a street market for less than the price of a coffee. When he opened it at home, he found that someone had written notes on almost every page.",
    "At first he was annoyed. Then he began to read them. \"Don't trust him!\" said one. \"I cried here, on the train, 1987,\" said another. Slowly, he became more interested in the unknown reader than in the characters.",
    "On the last page there was a final note: \"If you are reading this, add something and pass it on.\" Daniel took a pen, wrote three lines, and left the book on a bench in the park.",
  ], [
    ["How did Daniel feel about the notes at first?", "Annoyed", "Excited", "Sad"],
    ["What interested him most in the end?", "The person who had written the notes", "The characters in the novel", "The price of the book"],
    ["What did Daniel do with the book?", "He added a note and left it for someone else", "He sold it at the market", "He kept it on his shelf"],
  ]),
  text("books", "ADVANCED", "In Defence of Giving Up", [
    "Many devoted readers carry a quiet burden: the conviction that a book, once begun, must be finished. Abandoning a novel halfway feels like a failure of character, as though the author were watching with disappointment.",
    "The arithmetic, however, is unforgiving. Someone who reads twenty books a year for fifty years will get through a thousand, a mere fraction of what a modest library holds. Every dull chapter endured out of duty displaces a better one that will never be read.",
    "Of course, some books demand patience before they reward it, and a reader who quits at the first difficulty will miss a great deal. The art lies in telling resistance from indifference. If a book is hard, persevere; if it simply leaves you cold, close it without guilt.",
  ], [
    ["What \"burden\" does the author describe?", "Feeling obliged to finish every book", "Having too many books at home", "Not understanding difficult books"],
    ["Why does the author mention a thousand books?", "To show that our reading time is limited", "To encourage people to read faster", "To prove that libraries are too small"],
    ["When does the author think we should continue reading?", "When the book is difficult but still engaging", "When the book leaves us indifferent", "Only when a friend recommended it"],
  ]),

  // Natureza
  text("nature", "BEGINNER", "A Walk in the Forest", [
    "It is early in the morning. Sara and her grandfather are walking in the forest. The air is cold and clean.",
    "\"Listen,\" says her grandfather. Sara stops. She hears a bird, then water. They follow the sound and find a small river. A deer is drinking there. It is brown and very quiet. Sara wants to take a photo, but her phone is in the car. The deer looks at them and runs away. \"No photo,\" says Sara, \"but I will remember it.\"",
  ], [
    ["Who is Sara with?", "Her grandfather", "Her teacher", "Her dog"],
    ["What animal do they see near the river?", "A deer", "A bear", "A fish"],
    ["Why can't Sara take a photo?", "Her phone is in the car", "It is too dark", "The deer is too small"],
  ]),
  text("nature", "INTERMEDIATE", "The Bees on the Roof", [
    "From the street, the building looks like any other office. But on the roof, twelve floors up, live thousands of bees.",
    "The idea came from Olivia, an accountant who had learned beekeeping from her uncle. Her boss was worried about the risks, so she invited him to watch her open a hive. He was amazed by how calm the bees were.",
    "Cities can be surprisingly good places for bees, since parks, balconies and gardens offer many kinds of flowers. Now Olivia checks the hives every week, and each employee gets a small jar of honey at the end of the summer.",
  ], [
    ["Where do the bees live?", "On top of an office building", "In a park", "In Olivia's garden"],
    ["How did Olivia convince her boss?", "She let him see the bees up close", "She gave him some honey", "She asked her uncle to talk to him"],
    ["Why can cities be good for bees?", "They have a variety of flowers", "They are warmer in winter", "They have fewer people on the roofs"],
  ]),
  text("nature", "ADVANCED", "What the Mangroves Hold", [
    "Mangroves are seldom described as beautiful. They grow where river meets sea, in mud that smells of sulphur, on tangled roots that make walking all but impossible. For much of the last century, they were cleared with little regret.",
    "That indifference proved costly. The same roots that frustrate visitors slow down waves, sheltering coastal villages from storms. They serve as nurseries for young fish and crabs, on which whole communities depend. Moreover, the waterlogged soil beneath them locks away large amounts of carbon.",
    "Restoration is under way in many countries, though planting alone is no guarantee of success. Seedlings placed in the wrong spot are swept away within months. The most effective projects tend to restore the natural flow of water first, and then let the forest do much of the work itself.",
  ], [
    ["Why were mangroves cleared \"with little regret\"?", "People saw little value in them", "They were dangerous to villages", "They were quickly replaced by other forests"],
    ["How do mangroves protect the coast?", "Their roots weaken the waves", "Their smell keeps animals away", "Their leaves stop the wind"],
    ["What do successful restoration projects usually do first?", "Recover the natural movement of water", "Plant as many seedlings as possible", "Remove the mud"],
  ]),

  // Meditação
  text("meditation", "BEGINNER", "Five Quiet Minutes", [
    "Paul has a busy life. He has two children, a dog and a lot of work. He is always tired.",
    "One day, a friend tells him, \"Sit down for five minutes every morning. Close your eyes and breathe.\" Paul tries it. On the first day, he thinks about his emails. On the second day, the dog sits on his feet. But on the third day, he hears only his breath. He opens his eyes and smiles. The house is still noisy, but Paul is calm.",
  ], [
    ["Why is Paul always tired?", "He has a busy life", "He is ill", "He sleeps in the office"],
    ["What does his friend tell him to do?", "Sit and breathe for five minutes", "Buy a new dog", "Go on holiday"],
    ["How does Paul feel on the third day?", "Calm", "Angry", "Hungry"],
  ]),
  text("meditation", "INTERMEDIATE", "Walking Without Arriving", [
    "When people imagine meditation, they usually think of someone sitting with their eyes closed. For Teresa, that never worked. After two minutes, her back hurt and she started planning dinner.",
    "Then a teacher suggested walking meditation. The idea is simple: you walk slowly and pay attention to each step, without trying to get anywhere. When your mind goes somewhere else, you notice it and return to your feet.",
    "Now Teresa does it every day on her way home from the station. The walk takes five minutes longer than before. She says they are the best five minutes of her day.",
  ], [
    ["Why didn't sitting meditation work for Teresa?", "She felt pain and lost concentration", "She always fell asleep", "She had no quiet place at home"],
    ["What should you do when your mind wanders?", "Notice it and focus on your steps again", "Stop walking", "Walk faster"],
    ["When does Teresa practise?", "On her way home from the station", "Before dinner, in the garden", "Early in the morning"],
  ]),
  text("meditation", "ADVANCED", "The Myth of the Empty Mind", [
    "Perhaps the most persistent misconception about meditation is that it requires an empty mind. Beginners sit down, discover a torrent of thoughts, and conclude that they are somehow unsuited to the practice.",
    "Most teachers would argue the opposite. The aim is not to silence thinking but to change one's relationship with it: to observe a worry as it surfaces, rather than being swept along by it. Each time attention drifts and is gently brought back, something is being trained, much as a muscle is trained by repetition.",
    "None of this makes meditation a cure for everything, and the bolder claims made on its behalf deserve scrutiny. For some people it can even be uncomfortable. But seen as a modest exercise in attention, free of grand promises, it may be easier to begin and easier to keep.",
  ], [
    ["What mistaken belief does the text discuss?", "That meditating means having no thoughts", "That meditation must be learned from a teacher", "That meditation takes many hours"],
    ["Why is attention compared to a muscle?", "Because it gets stronger with repetition", "Because it can be injured", "Because it needs rest"],
    ["What is the author's attitude towards bold claims about meditation?", "Cautious", "Enthusiastic", "Hostile to the practice itself"],
  ]),

  // História
  text("history", "BEGINNER", "The Old Coin", [
    "Peter lives on a farm. One morning, he is working in the garden. He sees something small and round in the ground. It is a coin!",
    "The coin is very old and dirty. Peter cleans it with water. He can see the face of a man. He takes the coin to the museum in the city. A woman there looks at it for a long time. \"This is a Roman coin,\" she says. \"It is almost two thousand years old.\" Now the coin is in the museum, and Peter's name is next to it.",
  ], [
    ["Where does Peter find the coin?", "In the garden", "In the museum", "In a river"],
    ["What is on the coin?", "A man's face", "A horse", "A ship"],
    ["Where is the coin now?", "In the museum", "In Peter's house", "In a shop"],
  ]),
  text("history", "INTERMEDIATE", "A Town Under the Ash", [
    "In the year 79, Pompeii was a lively Roman town with shops, theatres and public baths. Its people lived near a volcano, Mount Vesuvius, but few of them considered it a danger.",
    "When the volcano erupted, ash and stones covered the town. Many people escaped, but many others did not. Pompeii was buried for more than 1,600 years.",
    "The disaster that destroyed the town also preserved it. Archaeologists have found bread in ovens, paintings on walls and even messages that ordinary people wrote in the streets. Thanks to them, we know not only how emperors lived, but also how a baker spent the day.",
  ], [
    ["What did most people in Pompeii think about Vesuvius?", "They didn't see it as a threat", "They were afraid of it every day", "They didn't know where it was"],
    ["Why is Pompeii so useful to archaeologists?", "The ash preserved everyday life", "The town was never destroyed", "The emperors wrote about it"],
    ["What did ordinary people leave in the streets?", "Written messages", "Gold coins", "Bread"],
  ]),
  text("history", "ADVANCED", "The Library We Keep Losing", [
    "Mention the Library of Alexandria and most people will picture a single catastrophic fire, with the wisdom of the ancient world reduced to ashes in one night. It is a powerful image. It is also, as far as historians can tell, misleading.",
    "The sources are fragmentary and often contradictory, but they point towards a gradual decline: political purges that drove scholars away, accidental damage during wars, and, above all, dwindling support. Papyrus is fragile. Texts that were not patiently recopied simply crumbled.",
    "The legend endures because a villain with a torch makes a better story than a shrinking budget. Yet the quieter version carries the more useful warning. Knowledge is rarely destroyed in a blaze; far more often, it is lost because nobody is paid to look after it.",
  ], [
    ["What does the author say about the story of the single great fire?", "It is probably inaccurate", "It is well documented", "It was invented recently by historians"],
    ["Why was recopying texts so important?", "Papyrus did not last", "Scholars were paid for each copy", "The originals were sold abroad"],
    ["What is the \"more useful warning\"?", "Knowledge disappears when it is neglected", "Libraries should be protected against fire", "Wars always destroy culture"],
  ]),

  // Filosofia
  text("philosophy", "BEGINNER", "The Child's Question", [
    "Mia is six years old, and she asks many questions. Today she is in the car with her father.",
    "\"Dad, is this the same river as yesterday?\" she asks. \"Yes, of course,\" he says. Mia thinks. \"But the water is different. Yesterday's water is in the sea now.\" Her father is quiet. He looks at the river. \"A very old philosopher said the same thing,\" he says. \"Was he six too?\" asks Mia.",
  ], [
    ["Where are Mia and her father?", "In the car", "On a boat", "At school"],
    ["What is different about the river, for Mia?", "The water", "The colour", "The name"],
    ["Who had the same idea a long time ago?", "A philosopher", "Mia's teacher", "Mia's mother"],
  ]),
  text("philosophy", "INTERMEDIATE", "The Ship of Theseus", [
    "Imagine a famous wooden ship kept in a harbour. Over the years, its planks become old, and workers replace them one by one. After a century, not a single original piece is left. Is it still the same ship?",
    "Some people say yes, because the changes were slow and the ship never stopped existing. Others say no, because everything in it is new.",
    "Now imagine that someone kept all the old planks and built a ship with them. Which one is the real ship? This ancient puzzle is not only about boats. Most of the cells in our bodies change too, and yet we feel that we are the same person.",
  ], [
    ["What happens to the ship over the years?", "All its parts are replaced", "It sinks in the harbour", "It is moved to a museum"],
    ["Why do some people think it is the same ship?", "The changes were gradual", "The name never changed", "The old planks were kept"],
    ["Why does the text mention our bodies?", "To show that the puzzle applies to us as well", "To explain how ships are built", "To prove that we become different people"],
  ]),
  text("philosophy", "ADVANCED", "What Is in Our Power", [
    "Epictetus was born into slavery and went on to become one of the most influential teachers of Stoicism. His central idea fits into a single sentence: some things are up to us, and others are not.",
    "Our judgements, intentions and choices belong to the first group. Our reputation, our wealth, the weather and the behaviour of others belong to the second. Misery, he maintained, comes largely from confusing the two, from staking our happiness on what we never controlled.",
    "Critics have objected that such a doctrine breeds passivity, or that it comforts the powerless instead of changing their circumstances. The charge is not trivial. But the Stoics did not preach indifference to action. An archer, in one of their favourite images, should aim as well as possible, while accepting that the wind may carry the arrow elsewhere.",
  ], [
    ["According to Epictetus, which of these is up to us?", "Our judgements", "Our reputation", "Our wealth"],
    ["What do critics fear the doctrine may encourage?", "Passivity", "Greed", "Violence"],
    ["What does the image of the archer illustrate?", "Doing your best while accepting the outcome", "The importance of winning", "The need to avoid risks"],
  ]),

  // Psicologia
  text("psychology", "BEGINNER", "A Bad Morning", [
    "Anna is having a bad morning. She wakes up late, and there is no coffee. On the bus, a man steps on her foot. \"Everything is terrible today,\" she thinks.",
    "At work, her friend Kate says, \"Tell me three good things about today.\" Anna thinks for a minute. \"The sun is shining,\" she says. \"A boy on the bus gave me his seat. And you are here.\" Kate smiles. Anna smiles too. It is the same day, but now it feels different.",
  ], [
    ["What is missing in the morning?", "Coffee", "Bread", "Her keys"],
    ["What does Kate ask for?", "Three good things", "Some money", "A cup of tea"],
    ["How does Anna feel at the end?", "Better", "Worse", "Sick"],
  ]),
  text("psychology", "INTERMEDIATE", "Why We Put Things Off", [
    "Rafael had two weeks to write a report. He cleaned the kitchen, organised his photos and watched videos about penguins. He started the report the night before the deadline.",
    "Many people think that this behaviour is caused by laziness. But someone who cleans a whole kitchen isn't being lazy. Psychologists often describe procrastination as a way of avoiding unpleasant feelings, such as boredom or the fear of doing something badly.",
    "That is why advice like \"just try harder\" rarely helps. It may be more useful to make the first step very small. Writing one bad sentence is easier than writing a good report, and after the first sentence, the second one often follows.",
  ], [
    ["What did Rafael do during the two weeks?", "Other tasks, instead of the report", "A little of the report every day", "Nothing at all"],
    ["According to the text, what is often behind procrastination?", "The wish to avoid bad feelings", "A lack of intelligence", "Too much free time"],
    ["What does the text recommend?", "Starting with a tiny step", "Trying much harder", "Working only at night"],
  ]),
  text("psychology", "ADVANCED", "The Stories Memory Tells", [
    "We like to think of memory as an archive: events are filed away and, with luck, retrieved intact. Decades of research suggest something more unsettling. Each time we recall an event, we partly rebuild it, and the reconstruction is vulnerable to influence.",
    "In a well-known experiment by Elizabeth Loftus and John Palmer, people watched films of car accidents and then estimated the speed of the vehicles. Those asked how fast the cars were going when they \"smashed\" into each other gave higher figures than those who heard the word \"hit\". A single verb had altered their judgement.",
    "The implications for courtrooms are obvious, since a sincere witness is not necessarily an accurate one. But there is a humbler lesson for the rest of us. In a family argument about what was really said ten years ago, everyone may be honest, and everyone may be wrong.",
  ], [
    ["How does the text describe the act of remembering?", "As partial reconstruction", "As opening a perfect file", "As pure invention"],
    ["What did the experiment show?", "The wording of a question can affect answers", "People are good at estimating speed", "Films are less reliable than photographs"],
    ["What does the author imply about witnesses?", "They can be honest and still mistaken", "They usually lie", "They should never be heard in court"],
  ]),

  // Tecnologia
  text("technology", "BEGINNER", "Grandma's New Phone", [
    "Today is Grandma Rose's birthday. She is eighty years old. Her family gives her a new phone.",
    "\"I don't need this,\" she says. \"My old phone is fine.\" Her grandson, Nick, shows her how to make a video call. He goes to the kitchen and calls her. Grandma sees his face on the screen. \"Nick! You are in my hand!\" she says. Now Grandma calls Nick every day. Sometimes she calls him five times a day!",
  ], [
    ["How old is Grandma Rose today?", "Eighty", "Sixty", "Ninety"],
    ["What does Nick teach her?", "To make video calls", "To send emails", "To take photos"],
    ["What happens at the end?", "Grandma calls Nick very often", "Grandma loses the phone", "Grandma uses her old phone"],
  ]),
  text("technology", "INTERMEDIATE", "A Weekend Offline", [
    "Priya worked for a technology company and answered messages from breakfast until bedtime. One Friday, she decided to try an experiment: she put her phone in a drawer and promised not to open it until Monday.",
    "Saturday was strange. She kept reaching for her pocket, and she got lost because she had no map. She had to ask a stranger for directions, and he recommended a little bakery on the way.",
    "By Sunday she had read half a book and had a long lunch with a neighbour. On Monday she found 143 messages. Only two of them were important. \"Next time,\" she thought, \"I'll write down the directions first.\"",
  ], [
    ["What was Priya's experiment?", "Spending a weekend without her phone", "Working from home for a weekend", "Testing a new phone"],
    ["What happened when she got lost?", "She talked to a stranger who helped her", "She went back home for her phone", "She called a neighbour"],
    ["What does the ending suggest?", "She plans to do it again", "She regretted the experiment", "She lost important messages"],
  ]),
  text("technology", "ADVANCED", "The Machines That Sound Certain", [
    "Modern language models can draft a contract, summarise a novel and apologise for their mistakes, all in flawless prose. That fluency is precisely what makes them tricky to judge.",
    "Among humans, hesitation is informative. When an expert pauses or says \"I'm not sure\", we adjust our trust accordingly. A model may deliver a correct date and an invented one in the same confident tone, leaving the reader with few clues as to which is which.",
    "It would be a mistake to conclude that such tools are useless. A calculator does not understand mathematics either, yet nobody would give it up. The sensible response is to match our scrutiny to the stakes: a suggested recipe needs only a glance, while medical or legal advice calls for verification from a reliable source.",
  ], [
    ["Why does fluency make these tools hard to judge?", "Errors sound as confident as facts", "Their texts are difficult to read", "They apologise too often"],
    ["Why does the author mention human hesitation?", "It helps us decide how much to trust someone", "It shows that experts are often wrong", "It proves that machines are superior"],
    ["What does \"match our scrutiny to the stakes\" mean?", "Check more carefully when more is at risk", "Always distrust the machine", "Use the tools only for recipes"],
  ]),

  // Música
  text("music", "BEGINNER", "The Man with the Guitar", [
    "Every morning, Lucy takes the train to work. At the station, there is a man with a guitar. He plays happy songs.",
    "Lucy never stops, because she is always late. But today the train is late too. So Lucy stands and listens. The man sings a song about the rain. His voice is beautiful. Some people start to dance! Lucy gives him some money and asks, \"What is your name?\" \"Sam,\" he says. \"See you tomorrow!\"",
  ], [
    ["Where does the man play?", "At the station", "In a restaurant", "On the train"],
    ["Why does Lucy stop today?", "Her train is late", "She doesn't work today", "She knows the man"],
    ["What is the song about?", "The rain", "Love", "A train"],
  ]),
  text("music", "INTERMEDIATE", "Learning the Piano at Sixty", [
    "When Helena retired, her colleagues gave her a plant. She gave herself a piano. She had wanted to play since childhood, but her family had never had enough money for lessons.",
    "Her teacher was twenty-four years old. In the first month, Helena's fingers felt like wood, and the neighbours heard the same eight notes again and again. She thought about giving up more than once.",
    "Two years later, she played a short piece at her granddaughter's birthday party. She made three mistakes. Nobody noticed except her teacher, who was sitting in the front row and smiling.",
  ], [
    ["Why hadn't Helena learned the piano as a child?", "Her family couldn't afford it", "She wasn't interested", "There were no teachers in her town"],
    ["How was the first month?", "Difficult and repetitive", "Easy and relaxing", "Too short to judge"],
    ["Who noticed the mistakes?", "Helena and her teacher", "Everyone at the party", "The neighbours"],
  ]),
  text("music", "ADVANCED", "Why Sad Songs Comfort Us", [
    "There is something paradoxical about seeking out sad music. We go to great lengths to avoid sorrow in daily life, yet we will happily play a mournful song on repeat, particularly when we are already feeling low.",
    "One explanation is that the sadness in music comes without consequences. Nobody has actually left; nothing has to be repaired. We can explore the emotion from a safe distance, as one might admire a storm through a window. Another is companionship: a well-written lament assures us that somebody else has felt this, and found words for it.",
    "Listeners often report not despair but a blend of tenderness, nostalgia and calm. Perhaps sad songs do not so much deepen our sorrow as give it a shape, and what has a shape is easier to carry.",
  ], [
    ["What is the paradox described in the text?", "We avoid sadness but enjoy sad music", "Sad songs are more popular than happy ones", "Happy people write sad songs"],
    ["What does the storm seen through a window represent?", "Feeling an emotion without being in danger", "The fear of being alone", "The power of loud music"],
    ["According to the last paragraph, what may sad songs do?", "Make sorrow easier to bear", "Turn sorrow into anger", "Make us forget the past"],
  ]),

  // Viagens
  text("travel", "BEGINNER", "The Wrong Bus", [
    "Maria is in London for the first time. She wants to see the big clock, Big Ben. She gets on a red bus and sits by the window.",
    "After thirty minutes, she sees trees and small houses. There is no clock here! \"Excuse me,\" she says to an old woman. \"Is this the bus to Big Ben?\" \"Oh no, dear,\" says the woman. \"You are on the wrong bus. But there is a lovely café here.\" They have tea and cake together. Maria doesn't see Big Ben today, but she makes a new friend.",
  ], [
    ["What does Maria want to see?", "Big Ben", "A museum", "The river"],
    ["What is the problem?", "She is on the wrong bus", "She has no money", "She lost her bag"],
    ["What do Maria and the woman do?", "They have tea and cake", "They take a taxi", "They go shopping"],
  ]),
  text("travel", "INTERMEDIATE", "The Lost Suitcase", [
    "When the last suitcase came round and it wasn't his, André realised that he was going to spend a week in Norway with only a T-shirt and a book.",
    "The airline promised to find his luggage \"soon\". Meanwhile, the owner of his guesthouse, a woman called Ingrid, opened a wardrobe full of thick jumpers. \"My sons left these when they moved out,\" she said. \"Choose whichever you like.\"",
    "The suitcase arrived on the day he was flying home. In all his photos, André is standing in front of mountains in a huge green jumper. He says it was the best trip of his life, and he hasn't packed a big suitcase since.",
  ], [
    ["What went wrong when André arrived?", "His suitcase didn't arrive", "He had packed too much", "He took someone else's suitcase"],
    ["How did Ingrid help him?", "She lent him warm clothes", "She called the airline", "She drove him to the shops"],
    ["How did the experience change him?", "He now travels with less luggage", "He stopped flying", "He moved to Norway"],
  ]),
  text("travel", "ADVANCED", "Too Many Visitors", [
    "A decade ago, the village had two restaurants and a bakery. Then a photograph of its harbour went viral. Now coaches arrive by nine, the bakery sells souvenirs, and the baker has moved inland, where rents are still affordable.",
    "Stories like this are repeated across the world, and they resist easy solutions. Tourism pays for schools and restores old buildings, but it can also hollow out the very places it celebrates. Some cities have introduced entry fees or caps on visitors; others try to steer travellers towards quieter regions and seasons.",
    "Individual travellers are not powerless either. Staying longer in fewer places, visiting outside peak months and spending money in locally owned businesses all make a difference. To travel well may simply mean behaving less like a consumer and more like a guest.",
  ], [
    ["Why did the baker leave the village?", "Living there had become too expensive", "The bakery burned down", "There were not enough customers"],
    ["What does \"hollow out\" suggest here?", "Tourism can remove a place's real life", "Tourism builds tunnels and roads", "Tourism always improves old buildings"],
    ["What does the author recommend to travellers?", "Staying longer and supporting local businesses", "Giving up travelling", "Visiting as many places as possible"],
  ]),

  // Culinária
  text("cooking", "BEGINNER", "Dad Makes Dinner", [
    "Mum is at work, so Dad makes dinner tonight. He wants to cook pasta with tomatoes. He opens the cookbook and puts on an apron.",
    "First, he cuts the onions, and he cries. Then he puts the pasta in hot water. The phone rings, and he talks for twenty minutes. Oh no! The pasta is very soft, and the sauce is black. The children look at the pan. \"It smells interesting,\" says his son. Dad laughs and takes the phone again. \"Hello, two large pizzas, please.\"",
  ], [
    ["What does Dad want to cook?", "Pasta", "Fish", "Soup"],
    ["Why is the food bad?", "Dad talks on the phone for too long", "The tomatoes are old", "There is no water"],
    ["What does the family eat in the end?", "Pizza", "Pasta", "Onions"],
  ]),
  text("cooking", "INTERMEDIATE", "The Secret Ingredient", [
    "Everyone in the family loved Aunt Vera's chocolate cake, but nobody could copy it. She always gave people the recipe, and she always added with a smile, \"There is one thing I didn't write down.\"",
    "Her nephew Hugo tried everything: coffee, cinnamon, even a little pepper. The cakes were good, but they weren't hers. Finally, he asked if he could watch her cook.",
    "She followed the recipe exactly. There was no secret powder. But she never hurried. She waited for the butter to get soft, she mixed slowly, and she let the cake cool for a whole hour. \"Now you know,\" she said. \"The secret ingredient is patience.\"",
  ], [
    ["What was strange about Aunt Vera's recipe?", "She said something was missing from it", "She refused to share it", "It was written in another language"],
    ["How did Hugo discover the secret?", "He watched her make the cake", "He tried adding pepper", "He found an old notebook"],
    ["What made her cake special?", "She took her time", "She used expensive chocolate", "She used less butter"],
  ]),
  text("cooking", "ADVANCED", "A Living Ingredient", [
    "A sourdough starter is an unglamorous thing: flour and water, left on a counter until wild yeast and bacteria move in. Feed it regularly and it will raise bread indefinitely. Neglect it and it turns grey and sour, though it can usually be coaxed back to life.",
    "Commercial yeast, which spread widely in the nineteenth century, made baking faster and far more predictable. Sourdough survived mostly in the hands of the stubborn, until a renewed appetite for slower food, and later the long months of the pandemic, brought it back into ordinary kitchens.",
    "Its appeal goes beyond flavour. In an age of instant delivery, a loaf that takes two days refuses to be rushed. It also resists standardisation: temperature, flour and the baker's own habits all leave their mark, so that no two starters ever behave in quite the same way.",
  ], [
    ["What makes a sourdough starter work?", "Wild yeast and bacteria", "Commercial yeast", "A large amount of salt"],
    ["What was the advantage of commercial yeast?", "It was quicker and more reliable", "It gave bread more flavour", "It lasted forever"],
    ["Why are no two starters exactly alike?", "Many local conditions affect them", "Bakers keep their recipes secret", "Each one uses a different kind of oven"],
  ]),

  // Trabalho
  text("work", "BEGINNER", "The First Day", [
    "Today is David's first day at his new job. He works in an office in the city centre. He wears a white shirt and a tie.",
    "He arrives at eight o'clock, but the door is closed. He waits for ten minutes. Then a woman in jeans arrives. \"Good morning! Are you waiting for someone?\" she asks. \"Yes, I am waiting for the boss,\" says David. \"I think she is late.\" The woman opens the door and smiles. \"You are right. I am late. Nice to meet you, David!\"",
  ], [
    ["What time does David arrive?", "At eight o'clock", "At nine o'clock", "At ten o'clock"],
    ["What is the woman wearing?", "Jeans", "A tie", "A white dress"],
    ["Who is the woman?", "David's boss", "A customer", "David's neighbour"],
  ]),
  text("work", "INTERMEDIATE", "The Meeting That Became an Email", [
    "Every Monday at nine, fourteen people sat in the same room for an hour. Each person explained what they had done the week before, while the others secretly answered messages under the table.",
    "One day, a new employee called Sofia asked an honest question: \"What would happen if we didn't have this meeting?\" There was a long silence. Nobody knew the answer.",
    "They decided to try it for a month. Instead of meeting, everyone wrote three lines in a shared document. People who needed to solve a problem met in small groups. At the end of the month, the only complaint came from the café downstairs, which was selling fewer coffees on Mondays.",
  ], [
    ["What was wrong with the meetings?", "People weren't really paying attention", "They started too late", "The room was too small"],
    ["What replaced the meeting?", "Short notes in a shared document", "A phone call", "A longer meeting once a month"],
    ["Who was unhappy with the change?", "The café downstairs", "Sofia", "The manager"],
  ]),
  text("work", "ADVANCED", "The Right Way to Disagree", [
    "Teams that never argue are often assumed to be healthy. In reality, prolonged silence may signal something else altogether: that people have learned it is safer to nod.",
    "Disagreement is most productive when it targets an idea rather than a person, and when it arrives early enough to matter. Objecting to a plan on the day of its launch is hardly courageous; raising the same doubt three weeks before is a service to everyone. It also helps to restate the other side's position first, fairly enough that they would recognise it as their own.",
    "Leaders set the tone here, usually without meaning to. A manager who thanks a colleague for an awkward question will hear more of them. One who sighs, however faintly, will soon be surrounded by agreement, and will be the last to learn that the project is in trouble.",
  ], [
    ["What might silence in a team mean?", "People don't feel safe to speak up", "Everyone is satisfied", "The work is too easy"],
    ["According to the text, when is an objection most useful?", "Early, while plans can still change", "On the day of the launch", "After the project has ended"],
    ["What happens to a manager who reacts badly to questions?", "They stop hearing about problems", "They earn more respect", "They finish projects sooner"],
  ]),
];
