// Facts and tips for the page “People of Yosemite”. The facts on the cards are in people.js.
import { PEOPLE } from './people.js';
import { factsOnCards } from './facts_on_cards.js';

export const LIVES = {
  lives: {
    what: 'Yosemite is a story about people as well as rock and water. Meet the families who were here first, and the drivers, cooks, rangers, artists, and troublemakers who came later. Each card holds a life, a place to see, and an idea for a program.',
    glance: [
      ['COUNT', 'people and groups, each with a card'],
      ['78 years', 'between To-tu-ya’s last day in the Valley and her return'],
      ['53 years', 'Galen Clark lived after he came to the mountains to die'],
      ['480 acres', 'the ranch of George Monroe’s mother, Mary'],
      ['47 years', 'Ah You worked at the Wawona Hotel'],
      ['60 summers', 'and more: Carl Sharsmith’s walks in Tuolumne Meadows'],
    ],
    scenes: ['Faces of Yosemite', 'Stories from old books'],
    facts: [
      ...factsOnCards(PEOPLE),
      [
        'Tall tales of the stage drivers',
        [
          [
            'Stage drivers tried to outdo each other with lies.',
            'Two authors collected the tales in 1961. For each one they wrote down who had told it, and to whom.',
            'lv_yarns',
          ],
          [
            'The driver Hank Williams wept when he told how his twin brother slid down a mountain in a gold pan.',
            'All that was left, he said, were the copper rivets of his brother’s overalls in a red-hot pan. It was a tall tale for tourists.',
            'lv_yarns',
          ],
          [
            'Two men in yellow raincoats once emptied half a dozen saddles in a row.',
            'John Degnan and a friend stood under an oak in the rain. Each horse that came by took fright and threw its rider.',
            'lv_yarns',
          ],
        ],
      ],
      [
        'Daily life in the old Valley',
        [
          [
            'The butcher of Yosemite Valley once had his white beard painted red with barn paint.',
            'Henry Frost thought that it was a good idea in the evening. In the morning he tried soap, kerosene, and turpentine, and the beard only got brighter.',
            'lv_yarns',
          ],
          [
            'In 1872 people in Yosemite Valley watched the new telegraph wire to see the messages go by.',
            'The first operator wrote this down many years later. His hotel guests stayed for days, not hours, because there was no road yet.',
            'lv_wire',
          ],
          [
            'The Navy hospital in The Ahwahnee had a bowling alley with six lanes and its own newspaper.',
            'It opened in June 1943 and closed in December 1945.',
            'lv_navy',
          ],
        ],
      ],
      [
        'How to read an old story',
        [
          [
            'Old books often leave out the names of the people who did the work.',
            'Hotel guides name the owners. The names of Chinese cooks, Native guides, and laundry workers mostly come from later research.',
            'chinese lv_ahw',
          ],
          [
            'Words of Native people were often written down in broken English by the person who listened.',
            'To-tu-ya’s words come to us that way. They tell us about the listener as well as the speaker.',
            'lv_last',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'The best stage driver in Yosemite was a Black man from Mariposa. George Monroe drove for almost 20 years and never had an accident. Three presidents rode with him.',
      ask: 'If one person from your family had a card here, who would it be, and what would the first line say?',
      do: 'Give each small group one card and three minutes. They choose the one moment of that life that they would put on a stage, and show it to the others without words. The others guess what happened. Then each group reads the first line of its card aloud.',
      theme: 'A park is made by the people who love it, work in it, and argue about it.',
      where:
        'The Yosemite Valley cemetery, a short walk from the museum. Within a few steps you can stand near Galen Clark, James Hutchings, James Lamon, George Fiske, Gabriel Sovulewski, and members of Native families. In Wawona, use the Yosemite History Center.',
      props: 'A portrait on a stick, a loaf of bread, a soda cracker, a piece of rope as reins, a white tablecloth.',
      care: 'Do not play the part of a Native person or of someone from another culture. Quote people by name and year. Do not repeat the slurs that stand in many old books. Say when a story is a legend. Keep the graves private and quiet.',
      story:
        'It is July 1929. An old woman steps out of a car in Yosemite Valley. She is about 89 years old. The last time she was here she was a girl, and soldiers were driving her family up a steep trail. People call her Maria Lebrado. Her name is To-tu-ya, Foaming Water. She looks for the wide meadow where she played, and finds trees. She looks for the houses, and finds a road. Then she hears something. She turns to the wall and sees Yosemite Falls, which she calls Chorlock. The people are gone, and the meadow has changed, but the water is still coming down. For one week she pounds acorns and talks, and Rose Taylor writes down what she says.',
      tricks: [
        'One person is enough. A group remembers a life better than a century.',
        'Start in the middle of a scene, with a smell or a sound. Give the dates at the end.',
        'Put two lives side by side: the hotel owner and the cook, the soldier and the girl, the painter and the packer.',
        'Stand where it happened, and say so: “She stood here.”',
        'Tell people what we do not know. A gap makes a group think.',
      ],
      quote: ['“She learned to handle a microphone, lecture with composure, answer questions with dignity.”', 'Shirley Sargent about Ta-bu-ce'],
      school: [
        ['Grade 3', 'History 3.2', 'Tell the story of one Native person of this region with facts from a card, and say who wrote them down.'],
        ['Grade 4', 'History 4.4', 'Choose one immigrant. Draw the journey on a map and explain what the person added to California.'],
        ['High school', 'History 11.2', 'Compare the card of a famous person with the card of a person whom you had not heard of. Why is one better known?'],
      ],
      epc: 'V',
    },
  },
};
LIVES.lives.glance[0][0] = String(PEOPLE.flatMap(g => g.cards).length);

export const LIVES_INTRO = {
  text: [
    'People have lived in Yosemite Valley for thousands of years. In 1851 a militia drove the Ahwahneechee from their homes. Some came back, worked in the hotels, and kept their skills alive. Their families belong to the seven tribes that are tied to the park today, so their cards come first here.',
    'After 1855 the newcomers built hotels, roads, and legends. Galen Clark guarded the giant trees, James Hutchings sold Yosemite to the world, and the Degnans sold it bread. Much of the hard work was done by people whom the guidebooks did not name: Chinese road builders and cooks, Native guides and laundry workers, and a Black stage driver, George Monroe, who was known across the state.',
    'Then came the people who protected the park and explained it. Buffalo Soldiers patrolled it before there were rangers. Clare Marie Hodges and Enid Michael did ranger work when few women were allowed to. George Meléndez Wright asked the National Park Service to put wild animals before shows. Ta-bu-ce, Lucy Telles, and Julia Parker taught visitors with their hands.',
    'Not every story here is a proud one, and some of the best known are not quite true. Each card says what the sources show and where they disagree. No tribe has reviewed this page. Use it to find one life that fits your place, your season, and your group.',
  ],
  src: 'tribes disrupt galen hutchings degnans chinese monroe buffalo hodges women wright baskets',
};
