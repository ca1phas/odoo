## HAP 插件开发工具

### 什么是视图插件？

视图插件又叫「自定义视图」，当 HAP 的表格、看板、层级、日历、画廊、详情、甘特图等系统视图不能满足用户视图展示需求的时候，开发者可以通过自己编写代码实现一个完全自定义的视图页面，用于展示工作表的记录数据。自定义视图支持搜索、筛选、统计、快速筛选和筛选列表等操作，还可以通过 HAP 公共 Javascript 接口实现调用系统组件，比如展示记录详情弹窗、调用新建记录窗口等等。

### 如何开发一个插件

[视图插件开发文档](https://help.mingdao.com/extensions/developer/view/)

```
Usage: mdye [options] [command]

Options:
  -v, --version          查看 mdye 版本
  -h, --help             帮助

Commands:
  auth                   mdye auth  HAP授权登录
  init [options]         mdye init view --id <id> --template
                         <template-name> 初始化项目，请从web端复制命令
  start                  mdye start 开始开发
  build                  mdye build
  push [options]         mdye push -m <message> 提交插件
  whoami                 mdye whoami  我是谁
  logout                 mdye logout  注销当前环境账户
  sync-params [options]  mdye sync-params -f <file-path> 同步插件参数配置，-f 非必填 默认文件路径为
                         ./.config/params-config.json
  help [command]         子命令帮助

```

### TIPS

添加 -d 可以额外打印处一些调试信息来辅助定位问题  
添加 -ic 或 --ignore-certificate 可以忽略证书验证
