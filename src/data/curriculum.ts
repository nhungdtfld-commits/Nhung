import { TopicMeta, UnitMeta } from '../types/domain';

export const TOPICS: TopicMeta[] = [
  {
    id: 'pronunciation',
    nameVi: 'Phát âm (Pronunciation)',
    nameEn: 'Pronunciation',
    descriptionVi: 'Phân biệt âm /ʃ/-/ʒ/, /ɒ/-/ɔː/, /tʃ/-/dʒ/ chuẩn sách Global Success.',
  },
  {
    id: 'word_stress',
    nameVi: 'Trọng âm từ (Word Stress)',
    nameEn: 'Word Stress',
    descriptionVi: 'Xác định trọng âm chính của từ vựng trọng tâm Unit 4, 5, 6.',
  },
  {
    id: 'vocabulary',
    nameVi: 'Từ vựng (Vocabulary)',
    nameEn: 'Vocabulary',
    descriptionVi: 'Nghĩa từ, cụm từ cố định, đồng nghĩa/trái nghĩa và điền từ theo ngữ cảnh.',
  },
  {
    id: 'grammar',
    nameVi: 'Ngữ pháp (Grammar)',
    nameEn: 'Grammar',
    descriptionVi: 'So sánh (like, different from, as...as), danh từ đếm được/không đếm được, lượng từ, giới từ.',
  },
  {
    id: 'written',
    nameVi: 'Bài tập tự luận (Written)',
    nameEn: 'Written Exercises',
    descriptionVi: 'Chia động từ, từ loại, sửa lỗi sai, viết lại câu và sắp xếp câu.',
  },
];

export const UNITS: UnitMeta[] = [
  {
    id: 'unit4',
    number: 4,
    titleEn: 'Music and Arts',
    titleVi: 'Âm nhạc và Nghệ thuật',
    subtitleVi: 'Nhạc cụ, họa sĩ, biểu diễn nghệ thuật truyền thống và cấu trúc so sánh.',
    imageUrl: '/src/assets/images/unit4_music_arts_1796658260802.jpg',
    accentColor: '#2563EB',
    phonetics: [
      {
        symbol: '/ʃ/',
        descriptionVi: 'Âm vô thanh "sh" (chu môi, đẩy hơi mạnh, dây thanh không rung). Thường gặp ở sh, c/t/ss + i/u.',
        examples: [
          { word: 'musician', ipa: '/mjuːˈzɪʃn/', meaningVi: 'nhạc sĩ' },
          { word: 'exhibition', ipa: '/ˌeksɪˈbɪʃn/', meaningVi: 'cuộc triển lãm' },
          { word: 'machine', ipa: '/məˈʃiːn/', meaningVi: 'máy móc' },
          { word: 'delicious', ipa: '/dɪˈlɪʃəs/', meaningVi: 'ngon' },
          { word: 'ocean', ipa: '/ˈəʊʃn/', meaningVi: 'đại dương' },
        ],
      },
      {
        symbol: '/ʒ/',
        descriptionVi: 'Âm hữu thanh (khẩu hình giống /ʃ/ nhưng dây thanh rung). Thường gặp ở -sion, -sure, -sual.',
        examples: [
          { word: 'television', ipa: '/ˈtelɪvɪʒn/', meaningVi: 'ti vi' },
          { word: 'pleasure', ipa: '/ˈpleʒə(r)/', meaningVi: 'niềm vui thích' },
          { word: 'leisure', ipa: '/ˈleʒə(r)/', meaningVi: 'thời gian rảnh' },
          { word: 'usually', ipa: '/ˈjuːʒuəli/', meaningVi: 'thường xuyên' },
          { word: 'decision', ipa: '/dɪˈsɪʒn/', meaningVi: 'quyết định' },
        ],
      },
    ],
    wordStressRulesVi: [
      'Danh từ ghép và danh từ 2 âm tiết chỉ nghệ thuật thường nhấn âm 1: ˈconcert, ˈportrait, ˈpuppet, ˈartist, ˈgallery.',
      'Động từ 2 âm tiết thường nhấn âm 2: perˈform, comˈpose, exˈhibit, preˈfer.',
      'Từ có đuôi -tion / -ian thường nhấn ngay trước đuôi đó: exhiˈbition, muˈsician, traˈditional.',
    ],
    vocabularyGroups: [
      {
        groupNameVi: 'Nhạc cụ & Âm nhạc (Music & Instruments)',
        items: [
          { word: 'musical instrument', pos: 'n.phr', ipa: '/ˈmjuːzɪkl ˈɪnstrəmənt/', meaningVi: 'nhạc cụ', exampleEn: 'Can you play any musical instrument?', exampleVi: 'Bạn có biết chơi nhạc cụ nào không?' },
          { word: 'compose', pos: 'v', ipa: '/kəmˈpəʊz/', meaningVi: 'sáng tác (nhạc)', exampleEn: 'Trinh Cong Son composed many famous songs.', exampleVi: 'Trịnh Công Sơn đã sáng tác nhiều ca khúc nổi tiếng.' },
          { word: 'composer', pos: 'n', ipa: '/kəmˈpəʊzə(r)/', meaningVi: 'nhà soạn nhạc', exampleEn: 'Mozart was a great classical composer.', exampleVi: 'Mozart là một nhà soạn nhạc cổ điển vĩ đại.' },
          { word: 'folk music', pos: 'n.phr', ipa: '/fəʊk ˈmjuːzɪk/', meaningVi: 'nhạc dân gian', exampleEn: 'Quan Ho is a type of Vietnamese folk music.', exampleVi: 'Quan họ là một loại hình nhạc dân gian Việt Nam.' },
          { word: 'concert', pos: 'n', ipa: '/ˈkɒnsət/', meaningVi: 'buổi hòa nhạc', exampleEn: 'We went to a live concert last Sunday.', exampleVi: 'Chúng tôi đã đi xem một buổi hòa nhạc trực tiếp Chủ nhật trước.' },
          { word: 'anthem', pos: 'n', ipa: '/ˈænθəm/', meaningVi: 'bài quốc ca / bài hát truyền thống', exampleEn: 'Tien Quan Ca is the national anthem of Vietnam.', exampleVi: 'Tiến Quân Ca là Quốc ca của Việt Nam.' },
        ],
      },
      {
        groupNameVi: 'Hội họa & Biểu diễn (Arts & Performances)',
        items: [
          { word: 'water puppetry', pos: 'n.phr', ipa: '/ˈwɔːtə ˈpʌpɪtri/', meaningVi: 'múa rối nước', exampleEn: 'Water puppetry is a traditional art form in Vietnam.', exampleVi: 'Múa rối nước là một loại hình nghệ thuật truyền thống ở Việt Nam.' },
          { word: 'art gallery', pos: 'n.phr', ipa: '/ɑːt ˈɡæləri/', meaningVi: 'phòng trưng bày nghệ thuật', exampleEn: 'There is a modern art gallery near my school.', exampleVi: 'Có một phòng tranh hiện đại gần trường tôi.' },
          { word: 'portrait', pos: 'n', ipa: '/ˈpɔːtrət/', meaningVi: 'bức tranh chân dung', exampleEn: 'She painted a beautiful portrait of her mother.', exampleVi: 'Cô ấy vẽ một bức chân dung tuyệt đẹp về mẹ mình.' },
          { word: 'exhibition', pos: 'n', ipa: '/ˌeksɪˈbɪʃn/', meaningVi: 'cuộc triển lãm', exampleEn: 'Let’s visit the photography exhibition this weekend.', exampleVi: 'Hãy cùng đi xem triển lãm nhiếp ảnh cuối tuần này.' },
          { word: 'paintbrush', pos: 'n', ipa: '/ˈpeɪntbrʌʃ/', meaningVi: 'cọ vẽ', exampleEn: 'He bought new oil paints and a paintbrush.', exampleVi: 'Cậu ấy đã mua sơn dầu mới và một cây cọ vẽ.' },
          { word: 'perform', pos: 'v', ipa: '/pəˈfɔːm/', meaningVi: 'biểu diễn', exampleEn: 'The students will perform a traditional dance.', exampleVi: 'Học sinh sẽ biểu diễn một điệu múa truyền thống.' },
        ],
      },
    ],
    grammarPoints: [
      {
        id: 'u4_like',
        titleVi: '1. So sánh giống nhau với "like"',
        formula: 'S + V + like + Noun / Pronoun',
        explanationVi: 'Dùng "like" (như, giống như) để chỉ sự tương đồng về tính chất, hành động hoặc ngoại hình giữa hai đối tượng.',
        examples: [
          { en: 'This painting looks like a real photograph.', vi: 'Bức tranh này trông giống như một bức ảnh thật.' },
          { en: 'He plays the piano like a professional musician.', vi: 'Cậu ấy chơi đàn piano như một nhạc sĩ chuyên nghiệp.' },
        ],
        commonTrapVi: 'Không dùng "as" thay cho "like" khi đứng trước danh từ/đại từ trong phép so sánh tương đồng ở trình độ lớp 7.',
      },
      {
        id: 'u4_different_from',
        titleVi: '2. So sánh khác biệt với "different from"',
        formula: 'A + be + different from + B',
        explanationVi: 'Dùng để diễn tả đối tượng A khác với đối tượng B.',
        examples: [
          { en: 'Water puppetry is different from modern cinema.', vi: 'Múa rối nước khác với điện ảnh hiện đại.' },
          { en: 'My taste in music is different from my sister’s.', vi: 'Gu âm nhạc của tôi khác với của chị gái tôi.' },
        ],
        commonTrapVi: 'Giới từ đi với "different" là "from" (không dùng "than" hoặc "with" trong bài thi chuẩn).',
      },
      {
        id: 'u4_as_as',
        titleVi: '3. So sánh ngang bằng và không bằng: (not) as ... as',
        formula: 'S + be/V + (not) as + adj/adv + as + Noun/Pronoun',
        explanationVi: 'Dùng "as + adj/adv + as" để nói hai đối tượng ngang bằng nhau; dùng "not as + adj/adv + as" để nói kém hơn / không bằng.',
        examples: [
          { en: 'Classical music is not as exciting as rock music.', vi: 'Nhạc cổ điển không sôi động bằng nhạc rock.' },
          { en: 'This portrait is as expensive as that landscape painting.', vi: 'Bức chân dung này đắt ngang với bức tranh phong cảnh kia.' },
        ],
        commonTrapVi: 'Tính từ/trạng từ nằm giữa "as ... as" luôn ở dạng nguyên mẫu (không thêm -er hay more).',
      },
    ],
    communicationPatterns: [
      {
        situationVi: 'Rủ bạn đi xem triển lãm / hòa nhạc (Expressing preferences & Inviting)',
        dialogue: [
          { speaker: 'Nick', lineEn: 'How about going to the art gallery this Saturday afternoon?', lineVi: 'Chiều thứ Bảy này đi phòng tranh nhé?' },
          { speaker: 'Trang', lineEn: 'I’d love to, but I prefer going to the water puppet show.', lineVi: 'Mình rất thích, nhưng mình thích đi xem múa rối nước hơn.' },
        ],
      },
    ],
  },
  {
    id: 'unit5',
    number: 5,
    titleEn: 'Food and Drink',
    titleVi: 'Đồ ăn và Thức uống',
    subtitleVi: 'Ẩm thực Việt Nam, nguyên liệu nấu ăn, danh từ đếm được/không đếm được và lượng từ.',
    imageUrl: '/src/assets/images/unit5_food_drink_1796658259553.jpg',
    accentColor: '#16A34A',
    phonetics: [
      {
        symbol: '/ɒ/',
        descriptionVi: 'Âm "o" ngắn (mở miệng vừa, phát âm ngắn và dứt khoát). Thường gặp ở chữ "o" trong âm tiết đóng.',
        examples: [
          { word: 'omelette', ipa: '/ˈɒmlət/', meaningVi: 'trứng ốp lết / trứng tráng' },
          { word: 'bottle', ipa: '/ˈbɒtl/', meaningVi: 'chai' },
          { word: 'pot', ipa: '/pɒt/', meaningVi: 'cái nồi' },
          { word: 'soft', ipa: '/sɒft/', meaningVi: 'mềm, nhẹ' },
          { word: 'hobby', ipa: '/ˈhɒbi/', meaningVi: 'sở thích' },
        ],
      },
      {
        symbol: '/ɔː/',
        descriptionVi: 'Âm "o" dài (tròn môi, kéo dài hơi hơn /ɒ/). Thường gặp ở or, aw, au, al, ough.',
        examples: [
          { word: 'pork', ipa: '/pɔːk/', meaningVi: 'thịt lợn' },
          { word: 'sauce', ipa: '/sɔːs/', meaningVi: 'nước sốt' },
          { word: 'water', ipa: '/ˈwɔːtə(r)/', meaningVi: 'nước' },
          { word: 'fork', ipa: '/fɔːk/', meaningVi: 'cái nĩa' },
          { word: 'morning', ipa: '/ˈmɔːnɪŋ/', meaningVi: 'buổi sáng' },
        ],
      },
    ],
    wordStressRulesVi: [
      'Danh từ 2 âm tiết chỉ món ăn và nguyên liệu thường nhấn âm 1: ˈomelette, ˈpancake, ˈbutter, ˈnoodle, ˈpepper, ˈsugar.',
      'Tính từ mô tả vị giác có đuôi -ious nhấn ngay trước đuôi: deˈlicious, nuˈtritious.',
      'Từ có đuôi -ade thường nhấn chính âm -ade: lemoˈnade.',
    ],
    vocabularyGroups: [
      {
        groupNameVi: 'Món ăn & Đồ uống (Dishes & Drinks)',
        items: [
          { word: 'beef noodle soup', pos: 'n.phr', ipa: '/biːf ˈnuːdl suːp/', meaningVi: 'phở bò', exampleEn: 'Beef noodle soup is my favourite dish for breakfast.', exampleVi: 'Phở bò là món ăn sáng yêu thích của tôi.' },
          { word: 'spring rolls', pos: 'n.phr', ipa: '/sprɪŋ rəʊlz/', meaningVi: 'nem rán / chả giò', exampleEn: 'My mother makes crispy spring rolls on holidays.', exampleVi: 'Mẹ tôi làm nem rán giòn vào các ngày lễ.' },
          { word: 'omelette', pos: 'n', ipa: '/ˈɒmlət/', meaningVi: 'trứng chiên / trứng rán', exampleEn: 'To make an omelette, beat two eggs with a little salt.', exampleVi: 'Để làm trứng rán, hãy đánh 2 quả trứng với một chút muối.' },
          { word: 'mineral water', pos: 'n.phr', ipa: '/ˈmɪnərəl ˈwɔːtə(r)/', meaningVi: 'nước khoáng', exampleEn: 'I’d like a bottle of mineral water, please.', exampleVi: 'Làm ơn cho tôi một chai nước khoáng.' },
          { word: 'winter melon juice', pos: 'n.phr', ipa: '/ˈwɪntə ˈmelən dʒuːs/', meaningVi: 'nước ép bí đao', exampleEn: 'Winter melon juice is very refreshing in summer.', exampleVi: 'Nước bí đao rất giải nhiệt vào mùa hè.' },
        ],
      },
      {
        groupNameVi: 'Nguyên liệu & Đơn vị đo (Ingredients & Measures)',
        items: [
          { word: 'flour', pos: 'n', ipa: '/ˈflaʊə(r)/', meaningVi: 'bột mì', exampleEn: 'We need 200 grams of flour to make pancakes.', exampleVi: 'Chúng ta cần 200 gam bột mì để làm bánh kếp.' },
          { word: 'turmeric', pos: 'n', ipa: '/ˈtɜːmərɪk/', meaningVi: 'nghệ', exampleEn: 'Turmeric gives the eel soup a nice yellow colour.', exampleVi: 'Nghệ tạo cho món súp lươn màu vàng đẹp mắt.' },
          { word: 'teaspoon', pos: 'n', ipa: '/ˈtiːspuːn/', meaningVi: 'thìa cà phê', exampleEn: 'Add half a teaspoon of pepper to the broth.', exampleVi: 'Thêm nửa thìa cà phê hạt tiêu vào nước dùng.' },
          { word: 'carton', pos: 'n', ipa: '/ˈkɑːtn/', meaningVi: 'hộp giấy (sữa, nước ép)', exampleEn: 'There is a carton of milk in the fridge.', exampleVi: 'Có một hộp sữa trong tủ lạnh.' },
          { word: 'ingredient', pos: 'n', ipa: '/ɪnˈɡriːdiənt/', meaningVi: 'nguyên liệu, thành phần', exampleEn: 'Fresh herbs are key ingredients of Pho.', exampleVi: 'Rau thơm tươi là nguyên liệu quan trọng của phở.' },
        ],
      },
    ],
    grammarPoints: [
      {
        id: 'u5_countable',
        titleVi: '1. Danh từ đếm được & không đếm được',
        formula: 'Countable: an apple, two eggs | Uncountable: milk, flour, beef, water',
        explanationVi: 'Danh từ đếm được có dạng số ít/số nhiều. Danh từ không đếm được (chất lỏng, bột, thịt, gia vị) không dùng a/an và không thêm -s.',
        examples: [
          { en: 'We need three eggs and some flour.', vi: 'Chúng ta cần 3 quả trứng và một ít bột mì.' },
          { en: 'There isn’t much sugar left in the jar.', vi: 'Không còn nhiều đường trong lọ.' },
        ],
        commonTrapVi: 'Khi muốn đếm danh từ không đếm được, phải dùng đơn vị chứa: a bottle of water, two kilos of beef, three cartons of milk.',
      },
      {
        id: 'u5_some_any',
        titleVi: '2. Cách dùng a / an / some / any',
        formula: 'a/an + N(đếm được số ít) | some (+, mời) | any (-, ?)',
        explanationVi: '"some" dùng trong câu khẳng định và lời mời lịch sự ("Would you like some...?"). "any" dùng trong câu phủ định và câu hỏi.',
        examples: [
          { en: 'There is some orange juice in the glass.', vi: 'Có một ít nước cam trong cốc.' },
          { en: 'Are there any onions in the kitchen?', vi: 'Trong bếp có củ hành nào không?' },
          { en: 'Would you like some green tea?', vi: 'Bạn có muốn uống một chút trà xanh không?' },
        ],
        commonTrapVi: 'Câu mời "Would you like...?" hoặc đề nghị "Can I have...?" dùng SOME thay vì ANY.',
      },
      {
        id: 'u5_how_much_many',
        titleVi: '3. Câu hỏi số lượng: How much / How many',
        formula: 'How many + N(đếm được số nhiều) | How much + N(không đếm được)',
        explanationVi: '"How many" hỏi số lượng cho danh từ đếm được số nhiều; "How much" hỏi lượng cho danh từ không đếm được (hoặc hỏi giá tiền).',
        examples: [
          { en: 'How many apples do you eat every day?', vi: 'Bạn ăn bao nhiêu quả táo mỗi ngày?' },
          { en: 'How much milk do we need for the cake?', vi: 'Chúng ta cần bao nhiêu sữa cho chiếc bánh?' },
        ],
        commonTrapVi: '"How many" LUÔN đi với danh từ đếm được ở dạng SỐ NHIỀU (eggs, tomatoes, cartons).',
      },
    ],
    communicationPatterns: [
      {
        situationVi: 'Gọi món và hỏi giá tại quán ăn (Ordering food & asking about prices)',
        dialogue: [
          { speaker: 'Waiter', lineEn: 'What would you like to drink?', lineVi: 'Quý khách muốn uống gì ạ?' },
          { speaker: 'Minh', lineEn: 'I’d like a glass of lemonade, please. How much is a bowl of beef noodle soup?', lineVi: 'Cho tôi một cốc nước chanh nhé. Một bát phở bò giá bao nhiêu ạ?' },
        ],
      },
    ],
  },
  {
    id: 'unit6',
    number: 6,
    titleEn: 'A Visit to a School',
    titleVi: 'Chuyến tham quan trường học',
    subtitleVi: 'Cơ sở vật chất trường học, Văn Miếu - Quốc Tử Giám và giới từ chỉ thời gian, nơi chốn.',
    imageUrl: '/src/assets/images/unit6_school_visit_1796658260206.jpg',
    accentColor: '#8B5CF6',
    phonetics: [
      {
        symbol: '/tʃ/',
        descriptionVi: 'Âm tắc xát vô thanh (đọc gần giống "ch" mạnh và bật hơi, không rung cổ họng). Thường gặp ở ch, tch, tu.',
        examples: [
          { word: 'teacher', ipa: '/ˈtiːtʃə(r)/', meaningVi: 'giáo viên' },
          { word: 'chicken', ipa: '/ˈtʃɪkɪn/', meaningVi: 'thịt gà' },
          { word: 'century', ipa: '/ˈsentʃəri/', meaningVi: 'thế kỷ' },
          { word: 'literature', ipa: '/ˈlɪtrətʃə(r)/', meaningVi: 'văn học' },
          { word: 'question', ipa: '/ˈkwestʃən/', meaningVi: 'câu hỏi' },
        ],
      },
      {
        symbol: '/dʒ/',
        descriptionVi: 'Âm tắc xát hữu thanh (khẩu hình giống /tʃ/ nhưng rung cổ họng). Thường gặp ở j, g(+e/i/y), dge.',
        examples: [
          { word: 'gym', ipa: '/dʒɪm/', meaningVi: 'phòng thể chất' },
          { word: 'subject', ipa: '/ˈsʌbdʒɪkt/', meaningVi: 'môn học' },
          { word: 'village', ipa: '/ˈvɪlɪdʒ/', meaningVi: 'ngôi làng' },
          { word: 'heritage', ipa: '/ˈherɪtɪdʒ/', meaningVi: 'di sản' },
          { word: 'project', ipa: '/ˈprɒdʒekt/', meaningVi: 'dự án' },
        ],
      },
    ],
    wordStressRulesVi: [
      'Danh từ 2 âm tiết chỉ trường học/môn học thường nhấn âm 1: ˈsubject, ˈcampus, ˈgarden, ˈplayground.',
      'Từ 3 âm tiết có hậu tố -y / -ry thường nhấn âm 1 hoặc cách cuối 2 âm tiết: ˈlibrary, ˈcentury, acˈtivity.',
      'Tính từ có đuôi -ic nhấn ngay trước -ic: hisˈtoric.',
    ],
    vocabularyGroups: [
      {
        groupNameVi: 'Cơ sở vật chất & Hoạt động (Facilities & Activities)',
        items: [
          { word: 'school library', pos: 'n.phr', ipa: '/skuːl ˈlaɪbrəri/', meaningVi: 'thư viện trường', exampleEn: 'Students often borrow reference books from the school library.', exampleVi: 'Học sinh thường mượn sách tham khảo ở thư viện trường.' },
          { word: 'computer room', pos: 'n.phr', ipa: '/kəmˈpjuːtə ruːm/', meaningVi: 'phòng máy tính', exampleEn: 'The computer room is on the second floor.', exampleVi: 'Phòng máy tính ở tầng hai.' },
          { word: 'science lab', pos: 'n.phr', ipa: '/ˈsaɪəns læb/', meaningVi: 'phòng thí nghiệm khoa học', exampleEn: 'We do biology experiments in the science lab.', exampleVi: 'Chúng tôi làm thí nghiệm sinh học trong phòng thí nghiệm.' },
          { word: 'outdoor activity', pos: 'n.phr', ipa: '/ˈaʊtdɔːr ækˈtɪvəti/', meaningVi: 'hoạt động ngoài trời', exampleEn: 'Planting trees is a meaningful outdoor activity.', exampleVi: 'Trồng cây là một hoạt động ngoài trời ý nghĩa.' },
          { word: 'entrance examination', pos: 'n.phr', ipa: '/ˈentrəns ɪɡˌzæmɪˈneɪʃn/', meaningVi: 'kỳ thi đầu vào', exampleEn: 'He passed the entrance examination to a gifted school.', exampleVi: 'Cậu ấy đã đỗ kỳ thi vào trường chuyên.' },
        ],
      },
      {
        groupNameVi: 'Di tích & Trường học nổi tiếng (Historic School & Heritage)',
        items: [
          { word: 'Temple of Literature', pos: 'n.phr', ipa: '/ˈtempl əv ˈlɪtrətʃə(r)/', meaningVi: 'Văn Miếu', exampleEn: 'The Temple of Literature was built in 1070.', exampleVi: 'Văn Miếu được xây dựng vào năm 1070.' },
          { word: 'Imperial Academy', pos: 'n.phr', ipa: '/ɪmˈpɪəriəl əˈkædəmi/', meaningVi: 'Quốc Tử Giám', exampleEn: 'The Imperial Academy is considered the first university in Vietnam.', exampleVi: 'Quốc Tử Giám được coi là trường đại học đầu tiên của Việt Nam.' },
          { word: 'well-known', pos: 'adj', ipa: '/ˌwel ˈnəʊn/', meaningVi: 'nổi tiếng', exampleEn: 'Chu Van An is a well-known teacher in Vietnamese history.', exampleVi: 'Chu Văn An là một người thầy nổi tiếng trong lịch sử Việt Nam.' },
          { word: 'gifted student', pos: 'n.phr', ipa: '/ˈɡɪftɪd ˈstjuːdnt/', meaningVi: 'học sinh năng khiếu / học sinh giỏi', exampleEn: 'This school is famous for training gifted students.', exampleVi: 'Ngôi trường này nổi tiếng đào tạo học sinh giỏi.' },
          { word: 'midterm test', pos: 'n.phr', ipa: '/ˈmɪdtɜːm test/', meaningVi: 'bài kiểm tra giữa kỳ', exampleEn: 'We will have our English midterm test next Monday.', exampleVi: 'Chúng tôi sẽ làm bài kiểm tra giữa kỳ tiếng Anh vào thứ Hai tới.' },
        ],
      },
    ],
    grammarPoints: [
      {
        id: 'u6_prep_time',
        titleVi: '1. Giới từ chỉ thời gian: at / in / on',
        formula: 'at + giờ / dịp ngắn | on + thứ / ngày tháng | in + tháng / mùa / năm / buổi',
        explanationVi: 'at (at 7:30 a.m., at noon, at break time); on (on Monday, on November 20th, on weekdays); in (in the morning, in September, in 1076).',
        examples: [
          { en: 'Our school starts at 7:15 a.m. every day.', vi: 'Trường chúng tôi bắt đầu học lúc 7:15 sáng mỗi ngày.' },
          { en: 'We visited the Temple of Literature on Sunday morning.', vi: 'Chúng tôi đã thăm Văn Miếu vào sáng Chủ nhật.' },
          { en: 'The Imperial Academy was founded in 1076.', vi: 'Quốc Tử Giám được thành lập vào năm 1076.' },
        ],
        commonTrapVi: 'Khi có cả thứ/ngày kết hợp với buổi (on Sunday morning, on the morning of May 5th) thì luôn dùng ON chứ không dùng IN.',
      },
      {
        id: 'u6_prep_place',
        titleVi: '2. Giới từ chỉ nơi chốn: at / in / on',
        formula: 'in + không gian bao quanh/thành phố | on + bề mặt/tầng lầu | at + địa điểm cụ thể',
        explanationVi: 'in (in the classroom, in the school garden, in Hanoi); on (on the second floor, on the wall, on the table); at (at school, at the school gate, at home).',
        examples: [
          { en: 'The science lab is on the third floor.', vi: 'Phòng thí nghiệm khoa học ở trên tầng ba.' },
          { en: 'The students are watering flowers in the school garden.', vi: 'Học sinh đang tưới hoa trong vườn trường.' },
          { en: 'Let’s meet at the school entrance at 8 a.m.', vi: 'Hãy gặp nhau ở cổng trường lúc 8 giờ sáng.' },
        ],
        commonTrapVi: 'Số tầng lầu (on the first/second/third floor) luôn dùng giới từ ON.',
      },
    ],
    communicationPatterns: [
      {
        situationVi: 'Hỏi về vị trí phòng học và lịch trình tham quan (Asking for locations & schedules)',
        dialogue: [
          { speaker: 'Mi', lineEn: 'Excuse me, where is the school library?', lineVi: 'Xin lỗi, thư viện trường ở đâu ạ?' },
          { speaker: 'Guide', lineEn: 'It’s on the second floor, next to the computer room. It opens at 7:30 a.m.', lineVi: 'Nó ở tầng hai, cạnh phòng máy tính. Thư viện mở cửa lúc 7:30 sáng.' },
        ],
      },
    ],
  },
];
