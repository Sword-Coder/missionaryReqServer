module.exports = {
  apps : [{
    name   : "missionWall-api",
    script : "index.js",
    exec_mode          : 'cluster',
    instances          : 'max',
    max_memory_restart : '260M',

    ignore_watch       : ['node_modules', 'reqMissioary.html', 'uploads', 'missionaries.json'],
    watch              : true,
}]
}
