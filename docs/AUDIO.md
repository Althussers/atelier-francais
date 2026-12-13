# 法语语音与本机录音

## 学习流程

在「设置」中可试听本机法语语音或切换到内置合成音。默认优先选择本机的 fr-FR，然后是其他本地法语语音。浏览器未提供本地语音或播放失败时，已收录的词、句、变位、对话、例句和听力题使用静态音频。浏览器语音列表会异步变化。导入的私人文本、未收录的词句需设备安装法语语音包。播放器只自动使用标记为本地的 SpeechSynthesisVoice。音频包只按内容哈希从本站获取，没有将朗读文本提交给外部 API。

听力训练含按课程选材的理解题、逐句与全文听写。完整播放后才能提交，做完才显示原文。点击播放可反复听，连续次数和速度可调。统计采用提交前最后选择的语速，记录该速度下完整播放的次数。切换速度后需重新听。允许对错题标记自认为困难的原因，不能由此推断用户的真实能力。听写题严格核对重音和省音撇号，忽略一般句读差异。

口语训练从单词、逐句、整篇到情景表达和复述。进入影子跟读前请戴好耳机，同意麦克风权限后跟着示范说，点「结束录音」完成。不要在录制中切页。每次上限五分钟，已停止的录音保存在当前站点、浏览器和学习档案对应的 IndexedDB 中，不上传云端。支持下载、回放、交替对比、自评和永久删除。浏览器清理数据可能丢失录音，定期导出含录音的本机备份。备份不加密，须妥善保管。大批录音可能占用较多内存，可先逐条下载。

录音依赖安全上下文、MediaRecorder 和 getUserMedia。优先使用实际支持的 WebM/Opus、MP4 或 Ogg，无法指定时使用浏览器默认编码。iPhone 请用 HTTPS，允许麦克风访问，录制期间保持页面在前台。自动连播、跨设备音频解码和权限交互因浏览器版本而异。若自动播放被拦截，请逐次点击播放。

口语训练中的可选识别仅在浏览器暴露 SpeechRecognition 接口时出现，需逐次确认，浏览器可能将当次语音提交到其服务商。失败时仍可独立使用本机录音功能。识别文本只在当前组件内比对，区分新增、缺失和替换的词，不用于掌握度或发音打分。现阶段没有专业音素评测和录音云端同步。

## 音频来源与许可

内置 MP3 为本站教学材料的机器合成朗读。使用 [Piper fr_FR-siwis-medium 模型及其模型卡](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium)，训练语料为 [SIWIS French Speech Synthesis Database，University of Edinburgh DataShare](https://datashare.is.ed.ac.uk/handle/10283/2353)，模型卡列明数据集许可为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本站生成音频经过调整语速、部分发音修正、插入句间停顿和有损编码，属于合成示范音，未由母语教师逐条听审。个别专名、联诵、韵律及孤立音节可能不准确。保留以上署名、来源和改动说明。模型、训练语料和生成工具不随站点发布。

## 更新离线包

仅在新增或编辑公开教学材料后执行。常规部署、使用和测试均不需要 Python、联网语音服务或 API 密钥。已提交的音频与索引必须作为整体更新。使用 Node 24 和安装项目依赖后的 Python 3.12 环境，在根目录执行以下命令。模型与缓存请保留在 Git 忽略的 scratch 下。

```bash
mkdir -p scratch/audio
python3 -m venv scratch/audio/env
scratch/audio/env/bin/pip install piper-tts==1.9.1 lameenc==1.9.0
origin=https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/siwis/medium
name=fr_FR-siwis-medium.onnx
curl -fLsS "$origin/$name" -o "scratch/audio/$name"
curl -fLsS "$origin/$name.json" -o "scratch/audio/$name.json"
echo "b1d946fd68d0347155fa59bce0a018924abbef3c1561181db45ca463d83963ef  scratch/audio/$name" | sha256sum -c -
scratch/audio/env/bin/python scripts/audio-pack.py "scratch/audio/$name" > scratch/audio/phones.tsv
npm test
```

检查 phones.tsv 的法语音素，逐条核对新增听力题音频，确认 public/audio 下的文件都被 src/components/audioIndex.json 引用后提交。脚本仅访问显式列出的静态教材，不访问用户档案。每段独立 MP3 保存到约 0.8 MB 的分包中，索引为文件名和字节切片的起止位置，结束位置不含在内。播放器最多在内存保留四个分包，PWA 缓存离线包。已生成的片段按文本哈希缓存在模型旁边，若更换模型或合成参数请使用新的工作目录。模型推理含随机成分，重新合成不会得到完全相同的二进制内容。
