// Academic website data. Update this file to add new publications or news.
const profile = {
  name:'Wenfeng Song', nameZh:'宋文凤', affiliation:'Beijing Information Science & Technology University (BISTU)',
  affiliationZh:'北京信息科技大学 · 计算机学院', title:'Associate Professor · M.S. Supervisor', titleZh:'副教授 · 硕士生导师',
  email:'songwenfenga@gmail.com',
  scholar:'https://scholar.google.com/citations?user=BDfZbbEAAAAJ',
  github:'https://github.com/buaaswf', orcid:'https://orcid.org/0000-0002-5101-1071',
  original:'https://buaaswf.github.io/',
  cv:'https://jsjxy.bistu.edu.cn/docs/2026-03/0d628d08699c41ec9d0ead6710a0262c.pdf',
  biography:{
    en:'I am an Associate Professor at the School of Computer Science, Beijing Information Science & Technology University. My research explores intelligent 3D and 4D digital humans, with a focus on controllable human motion generation, human–scene interaction, 3D reconstruction, and physics-aware embodied intelligence. I also work on the intersection of virtual reality and medicine, particularly digital patients and medical simulation.',
    zh:'我是北京信息科技大学计算机学院副教授、硕士生导师，主要围绕智能三维与四维数字人开展研究，关注可控人体动作生成、人–场景交互、三维重建及物理约束具身智能，并致力于虚拟现实与医学的交叉研究，尤其是数字患者与医学仿真。'
  }
};
const topics = [
  {id:'motion',en:'Human Motion & Interaction',zh:'人体动作与交互生成',descEn:'Controllable motion diffusion, stylization, contact-aware human–object and human–scene interaction.',descZh:'可控动作扩散、风格迁移、接触感知的人–物与人–场景交互。',color:'#28599e',papers:['flexmotion','hoi-plus','fcmd','hoianimator','mcml-dm','finestyle','st2m']},
  {id:'avatar',en:'3D / 4D Digital Humans',zh:'三维与四维数字人',descEn:'Dynamic avatars, expressive Gaussian deformation, neural human reconstruction and editable representations.',descZh:'动态数字人、表达驱动高斯形变、神经人体重建与可编辑表示。',color:'#4f7c9d',papers:['dynavatar','ctrlavatar','hf-human','facial','talkingstyle','attridiffuser']},
  {id:'scene',en:'3D Scene Intelligence',zh:'三维场景智能',descEn:'Scene semantics, dynamic knowledge graphs, hierarchical scene synthesis and spatially grounded animation.',descZh:'场景语义、动态知识图谱、层次化场景生成与空间约束动画。',color:'#13817b',papers:['maskscene','dkg','hoianimator']},
  {id:'embodied',en:'Embodied AI & Medical VR',zh:'具身智能与医工交叉',descEn:'Affordance grounding, interaction-oriented perception, medical image analysis and virtual clinical simulation.',descZh:'可供性定位、交互导向感知、医学图像分析及虚拟临床仿真。',color:'#9b6f42',papers:['centerformer','affordance','graph-diffusion']}
];
const news = [
{date:'2026.10',en:'Flexible Motion Stylization appears in IEEE TPAMI.',zh:'Flexible Motion Stylization 在 IEEE TPAMI 发表。',link:'https://jsjxy.bistu.edu.cn/xyxw/974576895e5c485f876282164966f768.htm'},
{date:'2026',en:'New research on dynamic avatars, hierarchical scene synthesis, human reconstruction and cohesive motion appears in IEEE TVCG.',zh:'动态数字人、层次化场景生成、人体重建与连贯动作生成等研究在 IEEE TVCG 发表。'},
{date:'2025.08',en:'Awarded an NSFC General Program as principal investigator on intelligent 4D digital human contextual interaction generation.',zh:'获批国家自然科学基金面上项目“知识启发的4D数字人情境化交互行为智能生成”，担任负责人。',link:'https://jsjxy.bistu.edu.cn/xyxw/a0d11fa1380b412981342d81d668dae8.htm'},
{date:'2025',en:'CtrlAvatar published at AAAI 2025.',zh:'CtrlAvatar 发表于 AAAI 2025。',link:'https://doi.org/10.1609/aaai.v39i7.32747'},
{date:'2024',en:'Two papers published at CVPR 2024 on human–object interaction and arbitrary motion stylization.',zh:'两项研究发表于 CVPR 2024，分别关注人–物交互与任意动作风格迁移。',link:'https://english.bistu.edu.cn/TeachingandResearch/ef0fa2cd1f6747e8a71db0cad14d5ed5.htm'},
{date:'2023',en:'Research on dynamic scene animation, two-person action recognition and sequential motion generation published in IJCV, TPAMI and ICCV.',zh:'动态场景动画、双人动作识别与连续文本动作生成工作发表于 IJCV、TPAMI 和 ICCV。'}
];
const grants = [
{year:'2026–',en:'National Natural Science Foundation of China — General Program',zh:'国家自然科学基金面上项目',detailEn:'Knowledge-inspired intelligent generation of contextualized interaction behavior for 4D digital humans',detailZh:'知识启发的4D数字人情境化交互行为智能生成',roleEn:'Principal Investigator',roleZh:'项目负责人',link:'https://jsjxy.bistu.edu.cn/xyxw/a0d11fa1380b412981342d81d668dae8.htm'},
{year:'2021–',en:'National Natural Science Foundation of China — Young Scientists Fund',zh:'国家自然科学基金青年科学基金项目',detailEn:'Research on automatic generation of dynamic virtual scenes',detailZh:'动态虚拟场景自动生成研究',roleEn:'Principal Investigator',roleZh:'项目负责人'},
{year:'2022–',en:'Beijing Natural Science Foundation',zh:'北京市自然科学基金项目',detailEn:'Virtual reality and artificial intelligence for medical training',detailZh:'虚拟现实与医学训练领域研究',roleEn:'Principal Investigator',roleZh:'项目负责人'}
];
const honors = [
{year:'2024',en:'First Prize, Science and Technology Award for Innovation Technology, China Simulation Federation',zh:'中国仿真学会科技奖创新技术一等奖',detailEn:'Co-recipient (2/15; CV record)',detailZh:'共同完成人（排名 2/15；个人简历记录）'},
{year:'',en:'Academic and professional service',zh:'学术与专业服务',detailEn:'Professional committee member in computer graphics, virtual reality and 3D vision communities (CV record).',detailZh:'CAD&CG、CCF VR&V、3DV 等相关专业委员会成员（个人简历记录）。'}
];
const education = [
{date:'2020–present',dateZh:'2020–至今',en:'Associate Professor, School of Computer Science, BISTU',zh:'北京信息科技大学计算机学院',detailEn:'Research and graduate supervision',detailZh:'科研与研究生培养'},
{date:'2015–2020',dateZh:'2015–2020',en:'Ph.D., Beihang University',zh:'北京航空航天大学 博士',detailEn:'Advisor: Academician Qinping Zhao',detailZh:'导师：赵沁平院士'},
{date:'2012–2015',dateZh:'2012–2015',en:'M.S., Beihang University',zh:'北京航空航天大学 硕士',detailEn:'Advisor: Prof. Huafeng Wang',detailZh:'导师：王华锋教授'}
];
const mentoring = {
en:['Graduate supervision in 3D vision, motion generation and virtual reality.','Students have received National Scholarships and progressed to doctoral study and further academic training.','Undergraduate research training, interdisciplinary projects and outstanding graduation-design supervision.'],
zh:['指导三维视觉、动作生成与虚拟现实方向研究生。','所指导学生获得国家奖学金，并继续攻读博士或开展科研深造。','开展本科生科研训练、交叉学科项目与优秀毕业设计指导。']
};
