log(JSON.stringify(await api.find('BoM Lines',P+'Paint Base',['Component','Component key','Bill of Materials'],{pageSize:5})));
