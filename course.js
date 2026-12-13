// Sections contain a title, explanation, runnable example and an experiment.
// Missions contain a goal, starting program, sample input and output checks.
export const weeks=[
{
 title:'程序设计与 AI 工具', subtitle:'IPO 模型 · 环境配置 · AI 代码生成', badge:'启航探险家',
 lessons:[
 ['从问题到算法','程序是一组有顺序的指令。先明确要解决的问题，再列出已知量、未知量和限制。算法是可以执行、能在有限步骤内结束的解法。比如 14 颗宝石每箱装 5 颗，先求整箱数，再检查余数。','gems = 14\nprint(gems // 5, gems % 5)','把宝石数改成 0、5、6，预测两列输出。为什么不能每箱装 0 颗？'],
 ['IPO 模型','Input 是输入的数据及单位，Process 是处理数据的规则，Output 是用户要看到的结果。商店输入单价和数量，处理时相乘，最后输出带单位的总价。先用一个能手算的小例子验证。','price = 3      # 输入，金币/瓶\ncount = 4      # 输入，瓶\ntotal = price * count  # 处理\nprint("金币", total)   # 输出','输出不是计算本身。注释掉最后一行，total 仍有值，但控制台里什么也看不到。'],
 ['搭建 Python 3 环境','本站实验室自带浏览器版 Python。安装桌面版时，从 python.org/downloads 获取 Python 3。Windows 安装时启用 PATH，终端执行 py -3 --version。macOS 可用 python3 --version。看到版本号才说明解释器可用。|在 VS Code 安装 Python 扩展，打开文件夹，用 Python: Select Interpreter 选择解释器。新建 hello.py 并保存 UTF-8。在文件所在目录执行 py -3 hello.py 或 python3 hello.py。终端命令不要写进 .py 文件。','import sys\nprint(sys.version.split()[0])\nprint(sys.executable)\nprint("你好，冒险岛！")','终端找不到解释器时检查 PATH 并重启终端。找不到文件时检查当前目录和 .py 后缀。'],
 ['读入、转换和打印','input 提示后读入一行文本，去掉末尾换行。int 把整数字符串转成整数。print 可用 sep 控制多个参数之间的分隔，用 end 改变行末字符。# 后是注释。','n = int(input("宝箱数："))\nprint("奖励", n * 5, sep=" = ", end=" 金币")','运行后输入宝箱数，按回车或点「发送」。也可以展开「预填输入」，每行对应一次 input()。去掉 int 再运行，比较字符串重复与数字乘法。','3'],
 ['让 AI 生成可验证的代码','写清身份、任务、输入输出、限制、例子和验收条件。可直接尝试“用 Python 3 为初学者编写换算程序。输入非负整数分钟，输出小时和剩余分钟。只用整数运算。先讲 IPO，再给代码，最后用 0、59、60、125 测试。”|先亲自算出预期答案，再审查 AI 有没有使用未学过的库、混淆单位或漏掉边界。避免把真实名单、密钥和私人数据发给 AI。','minutes = 125\nprint(minutes // 60, minutes % 60)','若 AI 用 / 得到 2.0833，说明没有满足“完整小时”的要求。给出失败样例，要求只修正运算符。']
 ],
 project:['营地补给站','读取箱数，每箱 6 瓶，送出 2 瓶。只输出剩余瓶数。补全计算式。','boxes = int(input())\nleft = 0  # 修改这里\nprint(left)','4',[['4','22'],['1','4'],['8','46']],'先乘后减，使用 boxes * 6 - 2。'],
 quiz:[
 ['计算总价时，单价和数量属于哪一步？','输入 I','处理 P','输出 O','进入公式前需要提供的数据是输入。'],
 ['print("3" * 2) 输出什么？','33','6','32','字符串乘整数表示重复。'],
 ['读取数量后要做加法，应该写哪一行？','n = int(input())','n = print(2)','n = "2"','input 返回字符串，先转成整数。'],
 ['换算分钟数，哪组测试更容易发现进位错误？','59、60、61','10、20、30','60、60、60','分别覆盖边界前、边界和边界后。']]
},
{
 title:'Python 快速入门', subtitle:'变量与表达式 · 运算符 · BMI 计算器',badge:'数值炼金师',
 lessons:[
 ['变量与赋值','变量是指向对象的名字。先求等号右侧的值，再把名字绑定到它。标识符可含字母、数字和下划线，不能用数字开头，也别占用关键字。大小写敏感，推荐用 snake_case。','coins = 10\nold = coins\ncoins = coins + 2\nprint(old, coins)\nold, coins = coins, old\nprint(old, coins)','= 用于赋值，== 比较两个值。coins += 2 对整数相当于 coins = coins + 2。'],
 ['四种常见类型','int 存整数，float 存近似小数，str 存文本，bool 只有 True 和 False。type 查看类型，int、float、str 显式转换。int(3.9) 向零截断，int("3.9") 会报错。','for x in [7, 7.0, "7", True]:\n    print(type(x).__name__, x)\nprint(float("3.9"), int(-3.9), bool("0"))','非空字符串都为真，"0" 也不例外。浮点计算可能有微小误差，比较时可用 math.isclose。'],
 ['表达式与优先级','** 乘方，* / // % 分别为乘、真除、向下取整除和求余，最后算 + -。同级一般从左向右，幂运算从右向左。可以加括号表示意图。','print(7 / 2, 7 // 2, 7 % 2)\nprint(-7 // 2, -7 % 2)\nprint(-2 ** 2, (-2) ** 2, 2 ** 3 ** 2)','只要 b 非零，就有 a == (a // b) * b + a % b。试算负数与正数的差异。'],
 ['比较与逻辑运算','<、<=、>、>=、==、!= 比较值。先比较，再按 not、and、or 的优先级组合。and 在左边为假时停止，or 在左边为真时停止。in 检查成员，is 检查是否为同一个对象。','h = 0\nprint(h > 0 and 65 / h ** 2 < 24)\nprint(18.5 <= 22 < 24)\nprint("Py" in "Python")','短路求值避免了除零。and 和 or 返回实际参与运算的操作数之一，不一定返回布尔值。'],
 ['BMI 计算器与格式化','体重单位为千克，身高单位为米。BMI = 体重 / 身高²。先确认输入为正数，再计算，最后显示。f 字符串的花括号中可放表达式，:.2f 将数值显示成两位小数。','cm, kg = 175, 70\nh = cm / 100\nif h > 0 and kg > 0:\n    bmi = kg / h ** 2\n    print(f"BMI = {bmi:.2f}")\nelse:\n    print("请输入正数")','不要把 kg / h * h 当作平方分母。BMI 这里只用作公式练习。']
 ],
 project:['BMI 计算器','依次读入身高（厘米）、体重（千克），输入均为正数。只输出两位小数的 BMI。','cm = float(input())\nkg = float(input())\nbmi = 0  # 换算单位后计算\nprint(f"{bmi:.2f}")','175\n70',[['175\n70','22.86'],['160\n64','25.00'],['180\n72','22.22']],'用 kg / (cm / 100) ** 2。'],
 quiz:[['17 // 5 与 17 % 5 分别是？','3 和 2','3.4 和 2','2 和 3','整除取商，余数为 17 − 3 × 5。'],['-2 ** 2 的值？','-4','4','-8','先算幂再取负号。'],['int(3.99) 等于？','3','4','3.99','int 对浮点数向零截断。'],['体重 kg，身高 m，哪条公式正确？','kg / m ** 2','kg / m * m','kg / m ^ 2','乘方用 **，^ 是按位异或。']]
},
{
 title:'AI 辅助编程方法论', subtitle:'Prompt 优化 · 代码审查 · AI 调试日志',badge:'提示词领航员',
 lessons:[
 ['把模糊需求变成规格','“帮我算成绩”没有说明数据范围、空值和格式。改为“输入三个 0 至 100 的整数，各占一行。用 Python 3 输出平均分并保留一位小数。只用本周学过的运算和 print。给出手算过程。”|把样例的输入与期待输出一起交给 AI。先要求它复述规则并指出缺失条件，再决定是否生成代码。','a, b, c = 80, 90, 100\nprint(f"{(a+b+c)/3:.1f}")','试着补充“出现负数时输出无效”。先问清是忽略这一项，还是拒绝整组数据。'],
 ['迭代 Prompt','第一轮只要算法和数据流。第二轮要求实现最小版本。第三轮提供反例并要求局部修改。每轮保留可运行的旧版，避免修改过多导致无法定位回归。','a, b = 3, 5\nprint("旧版本", a + b / 2)\nprint("修正后", (a + b) / 2)','给 AI 的反馈应包含输入 3、5，预期 4.0，实际 5.5。要求解释括号改变了什么。'],
 ['核验 AI 的答案','语法正确只说明可以解析。用正常值、边界值、错误输入三类样例检查业务规则。用 assert 表达预期，条件为假会触发 AssertionError。测试预期应独立推算。','score = 60\npassed = score >= 60\nassert passed, "60 应及格"\nassert not (59 >= 60)\nprint("边界检查通过")','断言适合开发阶段自检。正式输入校验要用分支或异常，优化模式可能关闭 assert。'],
 ['写一份可复现的 AI 调试日志','记录环境与版本、目标、最少复现代码、输入、预期、实际或完整报错、你的假设、AI 建议、采用理由、最小修改和回归结果。把猜测与已验证的事实分开。|示例记录“3 + 5 / 2 输出 5.5，预期 4。AI 怀疑优先级，手算证实先做除法。给总和加括号后，(3,5)、(0,0)、(-1,1) 均通过。”','for a, b, expected in [(3,5,4), (0,0,0), (-1,1,0)]:\n    value = (a+b)/2\n    print(a, b, value, value == expected)','用虚构输入替换个人资料，删去访问凭据。保留异常类型和必要的行号。']
 ],
 project:['修复 AI 的平均分程序','AI 忘了给总和加括号。修复它，保证两项都参加平均，输出一位小数。','a, b = int(input()), int(input())\nresult = a + b / 2\nprint(f"{result:.1f}")','3\n5',[['3\n5','4.0'],['0\n0','0.0'],['-1\n2','0.5']],'将求和放进括号，再除以 2。'],
 quiz:[['哪条需求可以直接验收？','输出保留两位小数','尽量准确','代码漂亮','可验收的要求能用输入和预期输出检验。'],['AI 声称 60 分及格，先测哪组？','59、60、61','80、90、100','0、10、20','边界最容易暴露 > 与 >= 混淆。'],['复现问题最重要的材料是？','最小代码和出错输入','账号密码','全部聊天截图','先让别人独立重现相同问题。'],['旧用例修复后再运行它，目的是什么？','检查回归','更换解释器','提高运行速度','验证修复没有破坏原有功能。']]
},
{
 title:'程序调试基础',subtitle:'断点 · 单步执行 · 异常捕获',badge:'故障侦察员',
 lessons:[
 ['错误分三类','语法错误会在程序开始执行前被解析器发现，例如 if 后漏冒号。运行时异常发生在执行到某条语句时，例如除以零。逻辑错误能跑完却给错结果，需要测试发现。','x = 3\ny = 5\nprint("实际", x + y / 2, "预期", 4)\nprint("差异", x + y / 2 - 4)','缩进也属于语法。检查是否混用制表符与空格，建议每级 4 个空格。'],
 ['从下往上读 Traceback','最后一行是异常类型与消息。向上找到自己写的文件、行号和语句，再查看调用者。NameError 常是名字未定义，TypeError 常是操作对象类型不对，ValueError 表示类型可接受但值不合适。','raw = "9分"\ntry:\n    print(int(raw))\nexcept ValueError as err:\n    print(type(err).__name__, str(err))','去掉“分”观察变化。需要看原始报错时，直接在实验室运行 print(int("9分"))。'],
 ['设置断点和观察变量','桌面 VS Code 中点行号左侧设红点，按 F5 开始调试。程序会在执行该行前暂停。把 i 和 total 加入监视，F10 逐行执行，F11 进入函数，Shift+F11 跳出，F5 继续到下个断点。|在浏览器也可以先用下面的跟踪输出模拟断点。每轮记下“执行前”和“执行后”，找到与手算首次分叉的位置。','total = 0\nfor i in range(1, 4):\n    print("执行前", i, total)\n    total += i\n    print("执行后", i, total)','当 i 为 3 时，执行 total += i 之前 total 是 3，执行后是 6。'],
 ['捕获预期异常','把可能失败的语句放进 try。发生异常后跳过 try 余下部分，按顺序寻找匹配的 except。else 只在 try 正常结束时执行，finally 适合清理资源。异常子类应写在父类前。','try:\n    n = int(input())\n    value = 12 / n\nexcept ValueError:\n    print("需要整数")\nexcept ZeroDivisionError:\n    print("不能为零")\nelse:\n    print(value)\nfinally:\n    print("处理结束")','依次输入 x、0、4。避免裸 except 吞掉真正的程序错误。','0']
 ],
 project:['补给分配器','输入人数，输出 12 整除人数的结果。非整数输出 格式错误，零输出 人数为零。','try:\n    n = int(input())\n    print(12 // n)\nexcept ValueError:\n    print("格式错误")\n# 还缺一个 except','0',[['0','人数为零'],['x','格式错误'],['5','2']],'追加 except ZeroDivisionError: 并在下一行缩进 4 个空格输出指定文字。'],
 quiz:[['断点停在 x += 1，原值 2，此刻 x 为？','2','3','1','断点停在该行执行之前。'],['int("abc") 抛出什么？','ValueError','TypeError','NameError','可以传字符串，但其内容无法转成整数。'],['try 中抛出异常被捕获，哪部分跳过？','else','finally','匹配的 except','else 只在 try 正常结束时执行。'],['程序能运行但把均分算错了，属于？','逻辑错误','语法错误','环境错误','应该用有确定答案的小样本对照。']]
},
{
 title:'流程控制',subtitle:'条件分支 · 循环 · 猜数字游戏',badge:'分支指挥官',
 lessons:[
 ['if、elif 和 else','条件后写冒号，块内统一缩进 4 个空格。从上到下执行第一个满足条件的分支。若需要多项同时生效，应使用多个独立的 if。','score = 95\nif score >= 90:\n    print("优秀")\nelif score >= 60:\n    print("通过")\nelse:\n    print("继续练习")','把第一个条件改成 >= 60 会让后面的优秀判断失去机会。分段时检查 59、60、89、90。'],
 ['for 与 range','for 从序列中依次取值。range(start, stop, step) 包含起点、不包含终点，默认从 0 开始、步长为 1。倒数用负步长，步长不能为零。','total = 0\nfor i in range(2, 11, 2):\n    total += i\nprint(total)\nprint(list(range(5, 0, -1)))','用 range(1, n + 1) 遍历 1 到 n。累加器若放进循环体会被反复重置。'],
 ['while、break、continue','while 每轮开始前判断条件。若忘记更新变量，循环可能永不结束。break 跳出最内层循环，continue 提前进入下一轮。循环的 else 在没有遇到 break 而正常结束时执行。','i = 0\nwhile i < 6:\n    i += 1\n    if i == 2:\n        continue\n    if i == 5:\n        break\n    print(i)\nelse:\n    print("完整遍历")','把 i += 1 放在 continue 后面有可能卡住。试着移除 break 分支再运行。'],
 ['嵌套循环与追踪','外层每走一步，内层要完成一轮。画三行四列的网格需要 3 × 4 次内层打印。若内层长度依赖行号，得到的就是三角形。','for row in range(1, 5):\n    for col in range(row):\n        print("*", end="")\n    print()','第 4 行会输出 4 个星号。空的 print() 负责换行。'],
 ['猜数字游戏','先在循环外选一个固定秘密数。每次根据提示排除一半区间。在 1 到 31 的范围内，每轮选中间数，最多猜 5 次。运行后先猜 16，读完提示再输入下一次猜测。也可在预填区一次输入 5 行。','import random\nsecret = random.randint(1, 31)\nfor turn in range(5):\n    guess = int(input(f"第 {turn+1} 次猜测（1～31）："))\n    if guess == secret:\n        print("猜中", turn + 1)\n        break\n    print("偏大" if guess > secret else "偏小")\nelse:\n    print("答案", secret)','randint 的两个端点都有机会选中。可以先把 secret 固定为 12，检查第二次命中的路径。','16\n12\n8\n4\n2']
 ],
 project:['猜数字雷达','秘密数字是 42。逐行读取整数，输出 偏大、偏小 或 猜中。猜中后立即停止。','while True:\n    x = int(input())\n    if x == 42:\n        print("猜中")\n        break\n    # 在这里输出提示','55\n30\n42',[['55\n30\n42','偏大\n偏小\n猜中'],['42\n1','猜中'],['1\n42','偏小\n猜中']],'在 if 之后添加 print("偏大" if x > 42 else "偏小")。'],
 quiz:[['list(range(1, 6, 2)) 的最后一项？','5','6','3','从 1 开始，每次加 2，遇到 6 前停止。'],['跳过本轮但继续下一轮用什么？','continue','break','return','continue 回到循环开头。'],['外层 3 次，每轮内层 4 次，共打印？','12 次','7 次','4 次','每次外层都执行完整的内层。'],['1～31 猜 16，提示偏大。下一个合理区间？','1～15','1～16','17～31','偏大表示 16 本身也该排除。']]
},
{
 title:'列表和元组',subtitle:'索引切片 · 增删改查 · 成绩管理',badge:'背包整理师',
 lessons:[
 ['创建与索引','列表用 []，元素有顺序，可重复，可混合类型。len 返回元素数。首项的下标是 0，末项是 -1。空列表没有可访问的下标，越界会抛出 IndexError。','scores = [86, 70, 92, 86]\nprint(len(scores), scores[0], scores[-1])\nprint(scores.count(86), scores.index(86))','index 只返回第一次出现的位置。若不确定是否存在，先用 in 检查。'],
 ['切片与浅拷贝','序列[start:stop:step] 选取左闭右开区间，负步长可反向。直接赋值让两个名字共享列表，切片 [:] 或 copy() 新建外层列表，内层可变对象仍可能共享。','a = [10,20,30,40,50]\nb = a\nc = a[:]\nb[0] = 99\nprint(a, c, a[1:4:2], a[::-1])','单个索引越界报错，切片的终点超出长度会自动截断。'],
 ['增删改与排序','append 追加一个元素，extend 逐个追加，insert 在指定位置插入。remove 按值删除首个匹配，pop 按位置删除并返回元素，del 可以删除切片。sort 原地排序并返回 None，sorted 返回新列表。','a = [83, 70]\na.append(90)\na.extend([88, 75])\na.insert(0, 60)\na[1] = 84\na.remove(70)\nprint(a.pop(), sorted(a, reverse=True))\na.sort()\nprint(a)','试试 append([88,75])，得到的是嵌套列表。遍历时尽量不要从原列表删除元素。'],
 ['元组和解包','元组 (姓名, 分数) 能表达固定字段。逗号创建元组，单元素元组要写 (90,)。不能替换元组的某一项，但元组里保存的列表仍可更改。解包时左右数量要对应。','row = ("小林", 86)\nname, score = row\nprint(name, score, type((90,)))\nfor i, value in enumerate(row, start=1):\n    print(i, value)','enumerate 同时给出序号和值。start=1 只改变序号，不改变原列表下标。'],
 ['成绩管理系统 · 列表版','用列表保存多条元组记录，按索引修改，按条件筛选。列表推导式由表达式、遍历部分和可选的 if 条件组成。统计前必须先处理空列表。','rows = [("小林", 80), ("小河", 55)]\nrows.append(("小石", 88))\nrows[0] = ("小林", 90)\nscores = [s for name,s in rows]\nprint([name for name,s in rows if s < 60])\nif scores:\n    print(max(scores), min(scores), sum(scores)/len(scores))','用 for 循环查找指定姓名并打印。出现重名时怎么办？下一周会用唯一编号当键。']
 ],
 project:['及格名单统计','输入一行空格分隔的整数成绩。输出及格人数和最高分，用一个空格分隔。空行输出 0 0。','scores = [int(x) for x in input().split()]\npassed = []  # 筛选出及格分数\nprint(len(passed), max(scores, default=0))','59 60 92 82',[['59 60 92 82','3 92'],['','0 0'],['51 40','0 51']],'使用 [s for s in scores if s >= 60]。'],
 quiz:[['[8, 9, 10][-1] 等于？','10','8','9','-1 从末尾取第一项。'],['单元素元组应该写成？','(7,)','(7)','[7]','元组的关键是逗号。'],['a = [2,1]，a.sort() 返回？','None','[1,2]','[2,1]','sort 排序原列表，返回 None。'],['a = [4,5,6]，a[0:2] 是？','[4,5]','[4,5,6]','[5,6]','切片不包含结束位置。']]
},
{
 title:'字典和集合',subtitle:'键值映射 · 集合运算 · 成绩查询',badge:'数据收藏家',
 lessons:[
 ['用键查找值','字典以 key: value 组成映射。键唯一且必须可哈希，常用字符串、数字或只含可哈希元素的元组。相同键再次赋值会覆盖旧值。字典保留插入顺序。','d = {"A": 87, "B": 72}\nd["A"] = 91\nd["C"] = 84\nprint(d["A"], "B" in d, 91 in d.values())','in 默认检查键。d["X"] 会触发 KeyError，d.get("X", 0) 会安全返回默认值。'],
 ['遍历与更新','keys、values、items 分别提供键、值、键值对视图。update 批量写入，pop 删除键并返回对应值。get 只读取，不会自动创建缺失的键。','counts = {}\nfor color in ["红","蓝","红"]:\n    counts[color] = counts.get(color, 0) + 1\ncounts.update({"绿": 3})\nfor k,v in counts.items():\n    print(k,v)\nprint(counts.pop("蓝",0))','把 get 的默认值从 0 改成 1 会造成每种颜色多记一次。'],
 ['集合去重与成员关系','set 保存互不相同的可哈希元素，不支持下标。空集合要用 set()，{} 创建的是空字典。add 加入一个值，update 合并多个元素，discard 忽略不存在的值，remove 会报 KeyError。','s = set([3, 1, 3])\ns.add(2)\ns.discard(9)\nprint(len(s), sorted(s), 1 in s)','需要确定输出顺序时使用 sorted。若按原顺序去重，可用 list(dict.fromkeys(seq))。'],
 ['交、并、差与对称差','A & B 是共有成员，A | B 是所有成员，A - B 只保留 A 中独有的元素，A ^ B 保留恰好属于一边的元素。A <= B 检查 A 是否为 B 的子集。','a, b = {1,2,3}, {2,3,4}\nfor result in [a & b, a | b, a - b, a ^ b]:\n    print(sorted(result))\nprint({2,3} <= b)','交换 a 和 b，只有差集结果发生变化。'],
 ['成绩管理系统 · 字典版','以唯一学号为键，成绩为值。学号是标识符，即使全是数字也应保留字符串以免丢失前导零。登记名单与已交成绩的键做差就能找到缺交者。','roster = {"01","02","03"}\nscores = {"01": 84, "02": 73}\nscores["02"] = 91\nprint("缺交", sorted(roster - set(scores)))\nprint("平均", sum(scores.values())/len(scores))\nprint(scores.get("03", "未登记"))','不能把未登记和 0 分混为一谈。试着给 03 录入 0 分，比较均分和缺交名单。']
 ],
 project:['找回缺交名单','第一行是全班编号，第二行是已交编号。去重后按字典序输出缺交编号，空格分隔。全交输出 齐了。','all_ids = set(input().split())\ndone = set(input().split())\nmissing = all_ids  # 修改这里\nprint(" ".join(sorted(missing)) or "齐了")','A B C D\nC A',[['A B C D\nC A','B D'],['A B\nB A','齐了'],['B A A\nZ','A B']],'从全班集合中减去已交集合。'],
 quiz:[['空集合怎么写？','set()','{}','[]','{} 是空字典。'],['{"a":1}.get("b", 8) 返回？','8','1','KeyError','缺少 b 时返回默认值。'],['{1,2} & {2,3} 的结果？','{2}','{1,3}','{1,2,3}','& 取双方共有的元素。'],['字典重复写入同一个键会怎样？','更新旧值','新增第二个同名键','总会报错','一个键只对应一个当前值。']]
},
{
 title:'标准模块应用',subtitle:'math · random · string · 正则表达式',badge:'模式捕手',
 lessons:[
 ['导入模块与 math','标准库随 Python 提供。import math 后使用 math.函数名，from math import sqrt 可直接用 sqrt。别把自己的脚本命名为 math.py 或 random.py。pi 是常量，sqrt 开平方，ceil 向上取整，floor 向下取整。','import math\nprint(math.ceil(-2.4), math.floor(-2.4))\nprint(math.sqrt(81), round(math.pi * 3 ** 2, 2))\nprint(math.isclose(0.1 + 0.2, 0.3))','ceil(-2.4) 是 -2，向上表示往数轴更大的方向。sqrt 处理负数会报 ValueError。'],
 ['random 与双色球模拟','random() 返回 [0,1) 的小数。randint(a,b) 包含两端，randrange(a,b) 排除 b。choice 选一项，choices 可重复抽取，sample 从不同位置不放回抽取，shuffle 原地打乱列表。','import random\nrng = random.Random(12)\nred = sorted(rng.sample(range(1,34), 6))\nblue = rng.randint(1,16)\nprint(*red, "蓝球", blue)','这里用固定种子复现实验。换成 random.Random() 重新抽样。红球 1～33 取六个不同号码，蓝球独立抽取。模拟无法预测真实开奖。'],
 ['string 字符表','string.ascii_letters 包含大小写英文字母，digits 是 0 到 9 的字符，punctuation 是常见 ASCII 标点，whitespace 包含空格、换行和制表符等。join 用指定分隔符把若干字符串合并。','import string, random\npool = string.ascii_uppercase + string.digits\nprint("".join(random.choices(pool, k=6)))\nprint("7" in string.digits, "七" in string.digits)','这是练习用编号。普通伪随机数不适合生成安全凭据。'],
 ['正则入门 · 文本、模式和原始字符串','re 用模式描述要找的文本。普通字符按原样匹配，默认区分大小写。模式前加 r，让 Python 保留反斜杠给正则引擎解释。要查找字面量的点、加号或括号，在前面加反斜杠。','import re\ns = "v1.2 v1x2 A+B"\nprint(re.findall(r"1.2", s))\nprint(re.findall(r"1\\.2", s))\nprint(re.findall(r"A\\+B", s))','点号默认代表除换行外的任意一个字符。r"1\\.2" 中的点只匹配真正的小数点。'],
 ['元字符一 · 字符集合与简写','[abc] 匹配其中一个字符，[a-zA-Z] 是英文字母范围，[0-9] 只匹配 ASCII 数字。[^0-9] 匹配一个非 ASCII 数字字符。方括号内开头的 ^ 表示取反，范围中的 - 表示连续字符。|\\d 匹配十进制数字，\\w 匹配 Unicode 字母、数字和下划线，也会匹配汉字，\\s 匹配空白。大写 \\D、\\W、\\S 是对应的反集。','import re\ntext = "A_中 3-9!"\nfor p in [r"[A-Z]",r"[^0-9]",r"\\d",r"\\w",r"\\s",r"\\W"]:\n    print(p, re.findall(p, text))','[ab] 表示 a 或 b 中的一个字符，ab 表示连续两个字符。要把 - 当普通字符，可放到集合末尾。'],
 ['元字符二 · 次数与贪婪匹配','量词只作用于前一个字符、字符集合或组。* 表示 0 次或多次，+ 表示至少 1 次，? 表示 0 次或 1 次。{n} 恰好 n 次，{m,n} 至少 m 至多 n 次，{m,} 至少 m 次。|默认尽量多匹配，同时满足后续模式。\\d+ 把连续数字作为一段。\\d* 可以匹配空字符串，所以结果里可能多出空项。','import re\nprint(re.findall(r"ab*c", "ac abc abbc"))\nprint(re.findall(r"ab+c", "ac abc abbc"))\nprint(re.findall(r"colou?r", "color colour"))\nprint(re.findall(r"\\d{2,3}", "1 23 4567"))\nprint(re.findall(r"\\d*", "A2"))','试试对 12345 使用 \\d{2}，只得到 12 和 34。最后一个数字不够两位。'],
 ['元字符三 · 位置与选择','^ 指字符串开头，$ 指结尾或末尾换行之前。\\b 表示单词边界，即 \\w 与非 \\w 的交界或相应的文本端点。它们匹配位置，不消耗字符。竖线 | 表示从左至右尝试的备选模式。','import re\nprint(re.findall(r"^A\\d{2}$", "A12"))\nprint(re.findall(r"\\bcat\\b", "cat cater cat!"))\nprint(re.findall(r"red|blue", "red green blue"))','^A|B$ 表示开头的 A 或末尾的 B。要限定整个备选范围，用 ^(A|B)$。'],
 ['match 与 search · 起点不同','re.match(pattern, text) 只在字符串起始处尝试，即使成功也不要求用完整段文本。re.search 会向后寻找第一个可匹配的位置。二者成功返回 Match 对象，失败返回 None。|先用 if m 判断是否成功，再调用 m.group() 取完整匹配。start() 为开始下标，end() 指向匹配之后的位置，span() 给出左闭右开的一对下标。','import re\ns = "货架 A12 B34"\np = r"[A-Z]\\d+"\nprint(re.match(p, s))\nm = re.search(p, s)\nif m:\n    print(m.group(), m.start(), m.end(), m.span())\nprint(re.match(p, "A12尾巴").group())','对 None 调用 group() 会报 AttributeError。试着把 s 改成 "A12 B34"，比较两者结果。'],
 ['findall · 找出所有不重叠结果','re.findall 从左向右扫描，按出现顺序返回所有互不重叠的匹配。没有匹配时返回空列表。没有捕获组时，每一项是完整匹配的文本，数字仍为字符串。','import re\ns = "货架 A12 B34"\nprint(re.findall(r"[A-Z]\\d+", s))\nprint(re.findall(r"Z\\d+", s))\nnums = re.findall(r"\\d+", s)\nprint(nums, sum(int(x) for x in nums))\nprint(re.findall("aa", "aaa"))','在 aaa 中找 aa 只有一项。第一个匹配消耗两个字符，剩下一个无法再匹配。'],
 ['分组 · group(0)、group(1) 与 groups()','圆括号把子模式合成一个整体，同时捕获匹配到的内容。组号按左括号出现顺序从 1 开始。group(0) 与 group() 都是完整匹配，groups() 给出各捕获组组成的元组。','import re\ns = "货架 A12 B34"\nm = re.search(r"([A-Z])(\\d+)", s)\nif m:\n    print(m.group(0), m.group(1), m.group(2))\n    print(m.groups(), m.span(2))\nprint(re.search(r"(ab)+", "abab").group(0))','量词可作用于整个组。重复捕获同一组时，group(1) 只保留最后一次捕获的内容。'],
 ['findall 与分组 · 三种返回结构','零个组返回完整匹配的字符串列表。一个组只返回该组的字符串列表。两个及以上组返回元组列表，每个元组依次包含各组内容。可选组未匹配时 findall 用空字符串占位。','import re\ns = "货架 A12 B34"\nprint(re.findall(r"[A-Z]\\d+", s))\nprint(re.findall(r"[A-Z](\\d+)", s))\nrows = re.findall(r"([A-Z])(\\d+)", s)\nprint(rows)\nfor letter, number in rows:\n    print(letter, int(number) + 1)','要同时保留字母和数字可用两个组并解包。只想要完整编号就去掉括号。'],
 ['贷款计算器 · 等额本息','本金 P、月利率 r、期数 n。年利率百分数先除以 100 再除以 12，年数乘 12 得期数。月供为 P × r × (1+r)ⁿ / ((1+r)ⁿ − 1)。总利息为月供乘期数减本金。零利率时单独用 P/n。','p, annual, years = 120000, 3.6, 10\nr, n = annual / 100 / 12, years * 12\nfactor = (1 + r) ** n\npay = p / n if r == 0 else p*r*factor/(factor-1)\nprint(f"月供 {pay:.2f} 总利息 {pay*n-p:.2f}")','先检查本金和期数为正、利率非负。只在最终显示时舍入，这里忽略费用与实际逐期取整。']
 ],
 project:['货架编号提取器','从一行文本提取一个大写英文字母紧跟连续数字的编号。只输出数字部分，以空格分隔，保留前导零。没有时输出 无。','import re\ntext = input()\npattern = r"改写模式"\nprint(" ".join(re.findall(pattern, text)) or "无")','货架 A12 B034',[['货架 A12 B034','12 034'],['X9 42 y2 Q100','9 100'],['无编号','无']],'用 [A-Z] 匹配字母，只把 \\d+ 放入捕获组。'],
 quiz:[['re.match(r"\\d+", "A12") 返回？','None','12','["12"]','match 不会跳过开头的 A。'],['re.search(r"\\d+", "A12B3").group() 是？','"12"','"123"','"3"','search 只返回第一段。'],['对 A12 用 ([A-Z])(\\d+) 做 findall，结果？','[("A", "12")]','["A12"]','["12"]','两个捕获组使每一项变为元组。'],['提取连续的一个或多个数字用什么？','\\d+','\\d?','[A-Z]+','+ 至少一次，? 允许零次或一次。']]
},
{
 title:'函数与高阶函数',subtitle:'参数传递 · Lambda · 薪资计算器',badge:'函数工匠',
 lessons:[
 ['定义、调用与返回值','def 建立函数，形参写在定义处，实参在调用时提供。函数体在调用时执行。return 终止当次调用并把值交给调用者。只 print 而没有 return，调用结果是 None。','def stats(a, b):\n    return a + b, abs(a - b)\n\ntotal, gap = stats(3, 8)\nprint(total, gap)','多个返回值实际打包为一个元组。去掉 return 看调用方能否解包。'],
 ['位置、关键字和默认值','位置参数按顺序绑定，关键字参数按名称绑定。普通位置实参要写在关键字实参前面，同一参数不能重复传值。默认值在定义时创建。不要用 [] 当累积容器的默认值，用 None 并在函数内新建。','def pay(hours, rate=30, bonus=0):\n    return hours * rate + bonus\nprint(pay(5))\nprint(pay(5, bonus=20, rate=35))','默认参数放在必填位置参数之后。调用 pay(5, hours=6) 会造成重复赋值。'],
 ['对象传递和作用域','参数名在函数内部绑定到传入的对象。重新给局部变量赋值不会替换调用者的变量，但原地修改共享列表会影响外部。局部名字遮蔽同名全局变量，优先用参数和返回值交换数据。','def edit(n, items):\n    n += 1\n    items.append(n)\n    return n\na = 2\nb = []\nprint(edit(a,b), a, b)','将 edit(a,b) 改为 edit(a,b.copy())，比较原列表。'],
 ['可变参数与解包','*args 收集多余的位置实参形成元组，**kwargs 收集额外关键字实参形成字典。调用时用 * 拆开序列，用 ** 拆开字符串键字典。','def total(*hours, **options):\n    return sum(hours) * options.get("rate", 10)\nprint(total(*[3,4], **{"rate":20}))','参数数量固定时显式写出名字，便于发现拼写错误。'],
 ['Lambda 和高阶函数','lambda 参数: 表达式 创建匿名函数，只能写一个表达式并自动返回。高阶函数接收或返回函数。sorted 的 key 决定按什么值比较，map 逐项变换，filter 保留条件为真的项。','rows = [("山", 80), ("海", 95), ("云", 56)]\nprint(sorted(rows, key=lambda row: row[1], reverse=True))\nscores = list(map(lambda row: row[1], rows))\nprint(list(filter(lambda s: s >= 60, scores)))','map 和 filter 返回可迭代的迭代器，转换为列表便于查看。key 接受函数本身。'],
 ['薪资计算器','假设每周前 40 小时按原时薪，超出部分按 1.5 倍计。把普通工时和加班工时分别限制在有效区间，避免对全部工时乘倍率。输入校验和计算分开。','def salary(hours, rate):\n    if hours < 0 or rate < 0:\n        raise ValueError("工时和时薪不能为负")\n    return min(hours, 40)*rate + max(0, hours-40)*1.5*rate\nfor h in [39,40,41]:\n    print(h, salary(h, 20))','这是课堂假设。试着把加班倍率做成默认参数，并检查 0 小时。']
 ],
 project:['一周薪资','工时与时薪各一行。前 40 小时按原价，超出部分按 1.5 倍，输出两位小数。','def pay(h, rate):\n    return h * rate  # 加入加班规则\nprint(f"{pay(float(input()), float(input())):.2f}")','45\n20',[['45\n20','950.00'],['40\n30','1200.00'],['0\n35','0.00']],'已有基础薪资，只需再加 max(0,h-40)*rate*0.5。'],
 quiz:[['函数只打印，没有 return，返回什么？','None','0','空字符串','执行到末尾默认返回 None。'],['lambda x: x * 2 传入 3 得到？','6','3','9','表达式的结果直接返回。'],['按元组第二项排序，key 应传？','lambda x: x[1]','lambda x: x[0]','x[2]','第二个位置的下标是 1。'],['收集任意数量的位置参数用？','*args','**kwargs','&args','*args 收集成元组。']]
},
{
 title:'模块化程序设计',subtitle:'模块拆分 · 跟踪调试 · 项目选题',badge:'架构设计师',
 lessons:[
 ['从函数到模块','每个 .py 文件都可以作为一个模块。按职责拆分，输入与显示放 main.py，业务计算放 scores.py，测试放 test_scores.py。让依赖从界面指向纯计算，避免两个文件顶层互相导入。','import math as m\nfrom statistics import mean\nprint(m.ceil(mean([82, 75, 93])))','模块别名缩短名称。尽量避免 import *，否则很难追踪名字来自哪里。'],
 ['创建并导入自己的模块','已预置 scores.py，里面定义了判断及格的函数 passed。下面的代码相当于同目录下的主程序。导入模块时，Python 会执行模块顶层代码，并在当前进程中缓存它。用 if __name__ == "__main__" 保护只应直接运行的演示。','# 从同目录的 scores.py 导入函数\nimport scores\nif __name__ == "__main__":\n    print(scores.passed(60))','展开预置文件，把及格线从 60 改为 70，再运行一次，观察结果。下载到本地时把 scores.py 和主程序放在同一个目录。'],
 ['跨模块跟踪','在入口调用行设置断点，F11 步入目标函数，检查实参、局部变量和调用堆栈。Shift+F11 返回上层，确认调用者接收到的值。定位错误时先区分输入解析错误和公式错误。','def average(values):\n    print("进入 average", values)\n    return sum(values)/len(values)\ndef report(raw):\n    data = list(map(int, raw.split()))\n    print("解析结果", data)\n    return average(data)\nprint(report("60 90"))','若报 ModuleNotFoundError，检查文件名、工作目录和解释器环境。若函数找不到，再看导入形式。'],
 ['作业重构与回归测试','先保存旧程序的正常、空输入和边界样例。再把解析、计算和格式化拆成独立函数。小步替换，每次比较新旧输出。让核心函数只依赖形参，不在内部读取 input。','def parse(line):\n    return [int(x) for x in line.split()]\ndef count_passed(xs):\n    return sum(x >= 60 for x in xs)\nassert count_passed(parse("59 60 61")) == 2\nassert count_passed([]) == 0\nprint("重构通过")','测试也可以独立成模块。单独测试纯函数比每次手动输入更快。'],
 ['大作业选题与验收','可以做图书借阅、问卷统计或收支分析。先写一句用户故事，例如“社团希望知道每种活动有多少人报名”。定义输入字段、异常规则、统计口径和输出格式。|第一版完成录入、保存和一项统计。第二版增加导入错误提示和图表。交付目录应含入口、计算模块、匿名样例、测试、运行说明和 AI 调试记录。','plan = {"输入": ["编号","活动"], "处理": "同一活动按编号去重", "输出": "各活动人数"}\nfor k,v in plan.items():\n    print(k,v)','用 3 行虚构数据、1 行重复数据、1 行缺失数据写出预期结果，作为验收样例。']
 ],
 project:['重构成绩模块','补全可复用的 mean_score 函数。非空返回均分，空列表返回 0，输出格式已给出。','def mean_score(xs):\n    return 0\n\ndef main():\n    xs = list(map(int, input().split()))\n    print(f"{mean_score(xs):.1f}")\n\nif __name__ == "__main__":\n    main()','60 90',[['60 90','75.0'],['','0.0'],['80 80 86','82.0']],'return sum(xs) / len(xs) if xs else 0'],
 quiz:[['哪个文件更适合存放纯计算？','scores.py','原始成绩.csv','README.md','把计算和界面分离便于测试。'],['直接运行脚本时 __name__ 是？','__main__','文件路径','None','入口保护可避免被导入时自动执行主流程。'],['想看到调用函数内部的每一步，使用？','步入 F11','继续 F5','跳过 F10','步入可以跟踪调用栈和局部变量。'],['重构前先准备什么？','样例和预期结果','删除旧程序','换配色','保留行为基准才能验证正确性。']]
},
{
 title:'文件与交互',subtitle:'CSV / JSON · 异常处理 · 问卷工具',badge:'档案管理员',
 lessons:[
 ['文本文件与路径','相对路径从当前工作目录出发。open 的 r 读取已有文件，w 创建或清空后写入，a 末尾追加。明确使用 UTF-8，with 在正常结束和异常时都会关闭文件。实验室每次运行使用临时目录。','with open("note.txt", encoding="utf-8") as f:\n    text = f.read()\nprint("出发路线：")\nprint(text, end="")\n\nwith open("route.txt", "w", encoding="utf-8") as f:\n    f.write(text.rstrip("\\n") + "\\n")\nwith open("route.txt", "a", encoding="utf-8") as f:\n    f.write("山顶\\n")\nwith open("route.txt", encoding="utf-8") as f:\n    for line in f:\n        print("到达", line.strip())','对照 note.txt 和运行后生成的 route.txt。read() 读取剩余内容，readline() 读一行，遍历文件适合逐行处理。读到末尾再读会得到空字符串。'],
 ['CSV 表格','CSV 适合每行字段相同的记录。用 csv.writer 的 writerow、writerows 写入，用 reader 读列表，DictReader 把首行作为键。文件用 newline="" 打开，让 csv 自己处理换行。','import csv\nwith open("data.csv", newline="", encoding="utf-8") as f:\n    rows = list(csv.DictReader(f))\nwith open("double.csv", "w", newline="", encoding="utf-8") as f:\n    writer = csv.writer(f)\n    writer.writerow(["item", "count"])\n    for row in rows:\n        amount = int(row["count"]) * 2\n        print(row["item"], amount)\n        writer.writerow([row["item"], amount])','带逗号的字段会被正确引用，不能简单 split(",")。读回的数字通常是字符串。'],
 ['JSON 结构','JSON 对象与数组对应 Python 的字典与列表。dumps 把对象变成字符串，loads 从字符串解析。dump 和 load 接受文件对象。ensure_ascii=False 保留可读中文，indent 控制缩进。','import json\nwith open("profile.json", encoding="utf-8") as f:\n    obj = json.load(f)\ns = json.dumps(obj, ensure_ascii=False, indent=2)\nprint(s)\nprint(json.loads(s)["分数"][0])','JSON 使用双引号、true、false、null。不要用 eval 解析外部输入。集合不能直接写成 JSON。'],
 ['处理损坏的数据','读取时区分 FileNotFoundError、PermissionError、UnicodeDecodeError 和 JSONDecodeError。捕获后告诉使用者哪一项有问题，保留原始数据。逐行处理时可记录出错行号并继续。','import json\nwith open("answers.jsonl", encoding="utf-8") as f:\n    for i, text in enumerate(f, 1):\n        try:\n            print(json.loads(text)["n"])\n        except (json.JSONDecodeError, KeyError) as e:\n            print("问题行", i, type(e).__name__)','JSONL 文件每行是一个独立的 JSON 值。第 2 行故意放了一个问号，把它改成 {"n":4} 后重试。JSONDecodeError 是 ValueError 的子类，更具体的异常要先处理。'],
 ['匿名问卷工具','只收集必要字段。把输入去掉两端空白，校验选项，保存有效答卷，最后统计各选项人数。把读取数据与汇总分开，避免把错误输入也计入总数。','import json\nwith open("survey.json", encoding="utf-8") as f:\n    raw = json.load(f)\nanswers = []\nfor s in raw:\n    s = s.strip().upper()\n    if s in {"A", "B"}:\n        answers.append(s)\ncounts = {k: answers.count(k) for k in ["A","B"]}\nprint(counts)\nwith open("counts.json", "w", encoding="utf-8") as f:\n    json.dump(counts, f, ensure_ascii=False, indent=2)','修改 survey.json 的选项，重新运行并下载 counts.json。每次从当前预置内容开始，输出文件只保留到下一次运行或离开页面。']
 ],
 project:['问卷核对员','读入一行 JSON 数组，只统计大写 A 的个数。无效 JSON 输出 格式错误。','import json\ntry:\n    answers = json.loads(input())\n    print(0)  # 统计 A\nexcept json.JSONDecodeError:\n    print("格式错误")','["A","B","A"]',[['["A","B","A"]','2'],['[]','0'],['?','格式错误']],'列表的 count("A") 就能统计出现次数。'],
 quiz:[['向已有文本末尾添加一行，用何模式？','a','w','r','w 会先清空文件，a 追加。'],['把 JSON 字符串还原成对象用？','json.loads','json.dump','json.dumps','loads 中的 s 表示字符串。'],['CSV 字段包含逗号时应当？','使用 csv.reader','手动按逗号分割','删掉所有逗号','标准库能处理正确引用的字段。'],['打开缺失文件读取会触发？','FileNotFoundError','IndexError','KeyError','文件路径不存在时检查工作目录。']]
},
{
 title:'Pandas 数据分析',subtitle:'数据清洗 · GroupBy · 数据可视化',badge:'图表大师',
 lessons:[
 ['安装与导入','本站运行示例会自动加载 Pandas 和 Matplotlib。桌面版建议在项目目录运行 python -m venv .venv，选择该环境的解释器并打开新终端，运行 python -m pip install pandas matplotlib。macOS 若使用 python3，替换命令中的 python。','import pandas as pd\nprint(pd.__version__)\ndf = pd.DataFrame({"班级":["A","B","A"], "成绩":[80,90,100]})\nprint(df)\nprint(df["成绩"].mean())','DataFrame 是带行索引和列名的二维表，Series 是一维序列。检查安装与运行使用同一解释器。'],
 ['读取数据与检查结构','pd.read_csv 可读取文件路径或文本流。head 看前几行，shape 给出行列数，info 显示类型和非空数量，describe 汇总计数、均值、分位数等。学号应按字符串读取。','import pandas as pd\ndf = pd.read_csv("scores.csv", dtype={"id":str})\nprint(df.head(), df.shape)\ndf.info()\nprint(df.describe())','删掉 dtype={"id":str} 再运行，观察编号 01 的前导零是否保留。CSV 出现乱码时确认编码。'],
 ['选列、筛选与派生列','df["score"] 是一列，df[["id","score"]] 是两列表格。loc 按标签或条件选择，iloc 按整数位置选择。多个条件分别加括号，用 &、| 组合。用 sort_values 排序。','import pandas as pd\ndf = pd.DataFrame({"id":["01","02","03"],"score":[80,56,91]})\ndf["pass"] = df["score"] >= 60\nprint(df.iloc[0])\nprint(df.loc[(df.score>=60) & (df.score<90), ["id","score"]])\nprint(df.sort_values("score",ascending=False))','不要用 Python 的 and 合并两列条件。要修改指定行，使用 df.loc[条件, 列名] = 新值。'],
 ['清洗成绩表','先定义每行代表一名学生的一次成绩。完全相同的重复记录用 drop_duplicates 去除。to_numeric(errors="coerce") 将错误文本变为缺失值。isna().sum() 统计缺失，dropna(subset=...) 只检查必要字段。|若缺失表示未参加考试，不应当擅自填成零分。只有在业务规则明确时才使用 fillna。最后用 between 筛出合法区间，比较清洗前后行数。','import pandas as pd\ndf = pd.read_csv("grades.csv")\ndf = df.drop_duplicates().copy()\ndf["score"] = pd.to_numeric(df.score, errors="coerce")\nprint("缺失", df.score.isna().sum())\ndf = df.dropna(subset=["score"])\nprint(df[df.score.between(0,100)])','清洗后留下 80、90、76、94。只按分数去重会误删同分的不同同学。试着将 150 修改成 60 再运行。'],
 ['GroupBy · 拆分、计算、合并','按班级列拆开记录，再对每组的成绩列计算统计量，最后合并为一张表。groupby("team")["score"].mean() 求各组均分。size 包括缺失行，count 只计非空值。sum、min、max 求和与极值。','import pandas as pd\ndf = pd.DataFrame({"team":list("AABB"), "score":[80,100,60,None]})\ng = df.groupby("team")["score"]\nprint(g.mean())\nprint(g.agg(["size","count","sum","min","max","mean"]).reset_index())','A 均分 90，B 均分 60。B 的 size 是 2，count 是 1。reset_index 把分组键从索引恢复成普通列。'],
 ['简单柱状图 · 比较类别','柱状图用柱高比较不同类别的同一指标。用分组后的班级名作为横轴、平均分作为纵轴。纵轴从 0 开始，注明单位和标题。plt.show() 将图表显示在输出区。','import pandas as pd\nimport matplotlib.pyplot as plt\ndf = pd.read_csv("teams.csv")\nmeans = df.groupby("team")["score"].mean()\nplt.bar(means.index, means.values, color=["#20af84","#52a6ec","#ffb339"])\nplt.ylim(0,100)\nplt.xlabel("班级")\nplt.ylabel("平均分")\nplt.title("各班平均成绩")\nplt.show()','在 teams.csv 中把第一项 80 改为 40，观察 A 柱下降 20 分。运行结果下方可以下载图表。'],
 ['简单折线图 · 观察变化','折线图适用于有顺序的时间点。先按周次排序，再使用 plot 连接相邻观测。marker 标记真实观测位置。多条曲线使用 label 和 legend 区分。','import pandas as pd\nimport matplotlib.pyplot as plt\ndf = pd.read_csv("weekly.csv")\ndf = df.sort_values("week")\nfor team in ["A","B"]:\n    plt.plot(df.week, df[team], marker="o", label=team)\nplt.xticks(df.week)\nplt.xlabel("周次")\nplt.ylabel("平均分")\nplt.legend()\nplt.show()','周次不排序，折线会来回折返。比较班级这类无先后顺序的类别更适合柱状图。'],
 ['综合项目 · 从脏数据到图表','把读取、检查、清洗、分组、导出和展示串起来。检查重复数与无效行数，使用两个班级的手算均值复核图表。to_csv 的 index=False 可避免保存多余的索引列。','import pandas as pd\nimport matplotlib.pyplot as plt\ndf = pd.read_csv("grades.csv")\ndf = df.drop_duplicates().copy()\ndf["score"] = pd.to_numeric(df.score, errors="coerce")\nclean = df[df.score.between(0,100)]\nreport = clean.groupby("team")["score"].agg(["count","mean"]).reset_index()\nprint(report)\nreport.to_csv("result.csv", index=False)\nplt.bar(report.team, report["mean"], color=["teal","orange"])\nplt.ylim(0,100)\nplt.title("清洗后各班均分")\nplt.show()','应留下 4 行。A 的均值为 87，B 的均值为 83。改动 150 为 60 后重新计算 B 的均值。']
 ],
 project:['营地均分排行榜','输入四个成绩，前两人 A 班，后两人 B 班。用 groupby 求各班均分，按 A、B 顺序各输出一行，保留一位小数。','import pandas as pd\ndf = pd.DataFrame({"team":list("AABB"),"score":list(map(int,input().split()))})\nmeans = df["score"]  # 在此按班级分组求平均\nfor n in means:\n    print(f"{n:.1f}")','80 90 60 70',[['80 90 60 70','85.0\n65.0'],['0 100 99 100','50.0\n99.5'],['70 70 80 80','70.0\n80.0']],'means = df.groupby("team")["score"].mean()'],
 quiz:[['删除完全重复的行用什么？','drop_duplicates()','dropna()','head()','dropna 按缺失值处理。'],['组内成绩 [80, 缺失]，count 为？','1','2','80','count 排除缺失，size 保留所有行。'],['每班平均分用什么聚合？','mean()','sum()','max()','mean 求平均。'],['观察每周成绩的变化趋势，选什么图？','折线图','饼图','无序堆叠图','有序的周次适合用折线连接。']]
}]
