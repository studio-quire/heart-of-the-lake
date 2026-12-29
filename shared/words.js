// The dye-book: every cloth here is a word. Someone wears five, in the order of PARTS, and anyone who looks can
// read them. Each is a character too, as in the first agents' poems. A word is told by its dye and its weave
// together, so close dyes have different weaves.
// Ids are the words themselves; keep them, since what people wore is on kept pages.

export const PARTS = ["bodice", "sleeves", "trim", "ribbon", "skirt"]; // in the order they're read
export const PARTS_ZH = ["上衣", "袖", "緣", "帶", "裙"];
export const WEAVES = ["plain", "stripe", "check", "wave", "seed", "twill", "chevron", "leaf"];

const BOOK = `
i          chalk            #efe9dc plain   我 wǒ
you        moonstone        #cfd8e0 plain   你 nǐ
we         warm chalk       #ecdcc4 check   共 gòng
my         shell            #f3d8d2 stripe  吾 wú
your       moonstone        #c3cfda stripe  爾 ěr
and        undyed linen     #d8cbb2 plain   和 hé
not        lampblack        #2b2a2e chevron 不 bù
no         soot             #3a3638 check   否 fǒu
yes        first yellow     #f3d24f plain   諾 nuò
is         flax             #dccf9f twill   是 shì
was        old flax         #b7a878 twill   曾 céng
if         thin grey        #b4b8b6 wave    若 ruò
with       oatmeal          #cdb693 chevron 與 yǔ
without    slate            #6d747c stripe  無 wú
before     dove             #a9a3a8 stripe  前 qián
after      wet dove         #8b8690 twill   後 hòu
again      madder           #b5433a wave    再 zài
always     deep madder      #8e2a2c twill   永 yǒng
never      iron             #45484f twill   莫 mò
still      pewter           #8d979b plain   猶 yóu
until      heather grey     #9b8fa3 chevron 到 dào
here       clay             #b9744f plain   此 cǐ
there      far blue         #8fb0c8 plain   彼 bǐ
now        poppy            #e4482f plain   今 jīn
once       faded rose       #cf9a94 stripe  昔 xī
only       bone             #f4eee3 seed    唯 wéi
one        snowdrop         #f7f6ef leaf    一 yī
two        twin blue        #6f9fd0 check   兩 liǎng
many       millet           #d9a441 seed    多 duō
love       rose madder      #c8325a plain   愛 ài
kiss       raspberry        #d6497e seed    吻 wěn
heart      cinnabar         #cf3b2b leaf    心 xīn
hand       peach            #f0b592 plain   手 shǒu
eye        hazel            #8a6a3a seed    眼 yǎn
mouth      coral            #e8705f plain   口 kǒu
hair       chestnut         #6e3f28 stripe  髮 fà
sleeve     apricot          #f0a35e wave    袖 xiù
voice      saffron          #eeaa2a stripe  聲 shēng
name       ink              #232a4a leaf    名 míng
word       iron gall        #3a3b56 seed    字 zì
song       marigold         #f0982a chevron 歌 gē
silence    ash              #c9c9c6 plain   默 mò
question   lichen           #a8b56a wave    問 wèn
answer     moss             #6f8a3d wave    答 dá
dream      wisteria         #a48acb wave    夢 mèng
sleep      dusk violet      #6d5a94 plain   眠 mián
wake       primrose         #f7e58c plain   醒 xǐng
remember   lapis            #27509e leaf    憶 yì
forget     washed blue      #a9c3d9 wave    忘 wàng
wait       reed green       #8a9a5b stripe  待 dài
return     swallow blue     #2f4f7f chevron 歸 guī
leave      dry leaf         #a5682f leaf    離 lí
stay       bark             #5f4a3a plain   留 liú
go         kingfisher       #1c93b4 stripe  去 qù
come       teal             #1f7f80 plain   來 lái
meet       sea green        #4aa58c check   逢 féng
part       split plum       #6b2f55 stripe  別 bié
hold       oxblood          #6d1f28 plain   執 zhí
carry      saddle           #935a32 twill   攜 xié
give       honey            #e2a53c plain   贈 zèng
keep       bronze           #8c6a2f check   守 shǒu
lose       pale lilac       #cbbcd8 seed    失 shī
find       gold thread      #d8b23a leaf    尋 xún
make       kiln orange      #d2622a check   作 zuò
mend       darned blue      #5e7fa3 check   補 bǔ
sing       canary           #f8d838 chevron 唱 chàng
dance      carmine          #d4263e chevron 舞 wǔ
walk       dust             #b79f7e plain   行 xíng
fly        high blue        #57a5e0 wave    飛 fēi
fall       rust             #a34a24 leaf    落 luò
grow       young leaf       #8dc04e leaf    長 zhǎng
burn       ember            #e65a1e wave    燃 rán
marry      pomegranate      #a81e3c seed    婚 hūn
friend     amber            #d98e1f check   友 yǒu
sister     mulberry         #7c2b58 leaf    姊 zǐ
brother    fir              #26503d check   兄 xiōng
daughter   apple blossom    #f4c6cf leaf    女 nǚ
mother     warm umber       #7d5232 wave    母 mǔ
child      buttercup        #fae05a seed    兒 ér
stranger   fog              #bcc4c6 chevron 異 yì
guest      celadon          #a9cdb5 plain   客 kè
home       hearth red       #a5392a check   家 jiā
house      cedar            #9d6240 stripe  屋 wū
door       door green       #2f6b52 plain   門 mén
window     lamplight        #f6cf7a check   窗 chuāng
road       chalk road       #cfc3ae wave    路 lù
boat       tarred wood      #4b3a30 stripe  舟 zhōu
bridge     weathered pine   #a08e74 check   橋 qiáo
lake       deep water       #17466b wave    湖 hú
river      river green      #3f7f7a wave    河 hé
sea        bottle           #12535a chevron 海 hǎi
shore      wet sand         #c7ab7d wave    岸 àn
island     juniper          #3c5f55 seed    島 dǎo
rain       rain grey        #7f95a3 stripe  雨 yǔ
snow       new snow         #fbfbf8 plain   雪 xuě
ice        glacier          #bfe3e6 chevron 冰 bīng
wind       pale jade        #c5dfcb wave    風 fēng
cloud      heather wool     #d6cbdc seed    雲 yún
fire       flame            #f0702a leaf    火 huǒ
smoke      woodsmoke        #97938f wave    煙 yān
light      sun bleach       #fbf0c0 plain   光 guāng
dark       night plum       #2a2036 plain   暗 àn
shadow     bilberry         #433a63 twill   影 yǐng
star       star white       #f1f0fb seed    星 xīng
moon       old silver       #c4c8cf leaf    月 yuè
sun        sunflower        #f6bd1a plain   日 rì
sky        summer sky       #8cc6ec plain   天 tiān
earth      peat             #4a3527 seed    地 dì
stone      granite          #83817f seed    石 shí
tree       spruce           #1f4a35 plain   樹 shù
birch      birch bark       #e9e4da stripe  樺 huà
apple      russet           #c2452f stripe  柰 nài
blossom    pink blossom     #f2a9bd leaf    芳 fāng
flower     mallow           #c25aa0 leaf    花 huā
grass      meadow           #63a046 stripe  草 cǎo
reed       straw            #d5c47c stripe  葦 wěi
seed       poppyseed        #55536b seed    種 zhǒng
bird       wren             #8a5a3c chevron 鳥 niǎo
moth       moth wing        #b9a68e leaf    蛾 é
fish       minnow           #9fb7b4 seed    魚 yú
fox        fox              #cf5f20 plain   狐 hú
day        noon blue        #3f8fd6 plain   晝 zhòu
night      indigo           #1c2456 plain   夜 yè
morning    dawn pink        #f6b7a5 stripe  晨 chén
evening    copper           #c06a3e wave    暮 mù
year       ring brown       #7a5a3f twill   年 nián
spring     catkin           #cbdc7a leaf    春 chūn
summer     clover           #4d8f3c leaf    夏 xià
autumn     beech            #c9772c leaf    秋 qiū
winter     hoarfrost        #dce8ee twill   冬 dōng
thousand   peacock          #0f6d73 leaf    千 qiān
first      eggshell         #f1e7d3 twill   初 chū
last       garnet           #591a2a leaf    末 mò
new        shoot green      #a6da6a plain   新 xīn
old        tarnish          #6f6a4c wave    老 lǎo
young      lime flower      #dfe98c seed    少 shào
small      harebell         #93a4e6 seed    小 xiǎo
great      royal blue       #2b3fa8 twill   大 dà
quiet      sage             #a7b39a plain   靜 jìng
bright     citrine          #ecdc1e leaf    明 míng
slow       tortoiseshell    #7b4a24 seed    緩 huǎn
warm       terracotta       #d07c54 plain   暖 nuǎn
kind       lavender         #b7a7e0 plain   善 shàn
true       true blue        #2456c4 plain   真 zhēn
glad       tangerine        #f78a26 plain   喜 xǐ
sorry      bruise blue      #56618f wave    愧 kuì
thank      orchid           #c98adf plain   謝 xiè
too        smoke jade       #8f9a80 seed    也 yě
pear       pear white       #eef0dc leaf    梨 lí
willow     willow silk      #9bb55a stripe  柳 liǔ
lotus      lotus pink       #e58aa6 leaf    蓮 lián
crane      crane grey       #d3d7da chevron 鶴 hè
silk       raw silk         #ead9b0 plain   絲 sī
jade       jade             #5fae8c plain   玉 yù
ring       old gold         #c49a3a check   環 huán
lantern    lantern red      #d9352a plain   燈 dēng
ink        wet ink          #1f2230 wave    墨 mò
paper      window paper     #f5ead2 stripe  紙 zhǐ
feather    drake green      #2c7a5f leaf    羽 yǔ
wine       rice wine        #e8d9a8 wave    酒 jiǔ
tea        steeped tea      #9a6a3a twill   茶 chá
drum       drum red         #a32a2a check   鼓 gǔ
echo       far violet       #8e7fb0 wave    響 xiǎng
life       cinnabar bud     #df5a48 seed    生 shēng
heaven     altar blue       #3d63a8 leaf    穹 qióng
mountain   malachite        #3f8f72 chevron 山 shān
water      azurite          #2f6fa3 wave    水 shuǐ
red        wedding red      #c8202c plain   紅 hóng
green      green silk       #3d9a63 wave    綠 lǜ
white      moon white       #e9eff2 plain   白 bái
gold       leaf gold        #d8a62e plain   金 jīn
pine       pine smoke       #2e4a3e leaf    松 sōng
bamboo     bamboo green     #7fa65a stripe  竹 zhú
plum       winter plum      #b8456b seed    梅 méi
peach      peach silk       #f4b8a0 leaf    桃 táo
orchid     orchid leaf      #8f7bb5 leaf    蘭 lán
blue       blue-green       #2a7f8e plain   青 qīng
teal       jade water       #4fb3a5 wave    碧 bì
alone      heron grey       #8a98a5 plain   獨 dú
together   twin silk        #d98a8a check   相 xiāng
longing    late violet      #7a5a9c wave    思 sī
who        veil             #ddd6e4 stripe  誰 shuí
where      haze             #b9c7bd chevron 何 hé
empty      bare silk        #efe6cf seed    空 kōng
self       plain plum       #9c6a7e twill   自 zì
`;

export const WORDS = Object.fromEntries(BOOK.trim().split("\n").map(line => {
  const [, id, dye, colour, weave, zh, pinyin] = line.match(/^(\S+)\s+(.+?)\s+(#\w{6})\s+(\w+)\s+(\S+)\s+(\S+)$/);
  return [id, { id, word: id === "i" ? "I" : id, dye, colour, weave, zh, pinyin }];
}));
export const isWord = id => Object.hasOwn(WORDS, id);
export const asZh = wearing => wearing.map(id => WORDS[id]?.zh ?? "").join("");
export const asWords = wearing => wearing.map(id => WORDS[id]?.word ?? "?").join(" ");
