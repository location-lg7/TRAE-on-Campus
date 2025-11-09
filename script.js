// 数据存储管理（本地存储实现）。如果全局已有 FamilyData（如 Firebase 版本），则使用全局的。
var FamilyData = window.FamilyData || {
    // 初始化数据
    init() {
        if (!localStorage.getItem('familyMembers')) {
            localStorage.setItem('familyMembers', JSON.stringify([]));
        }
        if (!localStorage.getItem('familyPhotos')) {
            localStorage.setItem('familyPhotos', JSON.stringify([]));
        }
        if (!localStorage.getItem('familyAchievements')) {
            localStorage.setItem('familyAchievements', JSON.stringify([]));
        }
        if (!localStorage.getItem('familyActivities')) {
            localStorage.setItem('familyActivities', JSON.stringify([]));
        }
        if (!localStorage.getItem('familyMessages')) {
            localStorage.setItem('familyMessages', JSON.stringify([]));
        }
        if (!localStorage.getItem('familyEntityComments')) {
            localStorage.setItem('familyEntityComments', JSON.stringify({}));
        }
    },

    // 计算团体作用域下的存储键
    storageKey(base) {
        const gid = window.App && window.App.currentGroupId;
        return gid ? `${gid}:${base}` : base;
    },

    // 获取所有家庭成员
    getMembers() {
        return JSON.parse(localStorage.getItem(this.storageKey('familyMembers')) || '[]');
    },

    // 保存家庭成员
    saveMember(member) {
        const members = this.getMembers();
        if (member.id) {
            // 更新现有成员
            const index = members.findIndex(m => m.id === member.id);
            if (index !== -1) {
                members[index] = member;
            }
        } else {
            // 添加新成员
            member.id = Date.now().toString();
            members.push(member);
        }
        localStorage.setItem(this.storageKey('familyMembers'), JSON.stringify(members));
        return member;
    },

    // 删除家庭成员
    deleteMember(id) {
        const members = this.getMembers();
        const filtered = members.filter(m => m.id !== id);
        localStorage.setItem(this.storageKey('familyMembers'), JSON.stringify(filtered));
    },

    // 获取所有照片
    getPhotos() {
        return JSON.parse(localStorage.getItem(this.storageKey('familyPhotos')) || '[]');
    },

    // 保存照片
    savePhoto(photo) {
        const photos = this.getPhotos();
        photo.id = Date.now().toString();
        photos.push(photo);
        localStorage.setItem(this.storageKey('familyPhotos'), JSON.stringify(photos));
        return photo;
    },

    // 获取所有成就
    getAchievements() {
        return JSON.parse(localStorage.getItem(this.storageKey('familyAchievements')) || '[]');
    },

    // 保存成就
    saveAchievement(achievement) {
        const achievements = this.getAchievements();
        achievement.id = Date.now().toString();
        achievements.push(achievement);
        localStorage.setItem(this.storageKey('familyAchievements'), JSON.stringify(achievements));
        return achievement;
    },

    // 删除成就
    deleteAchievement(id) {
        const achievements = this.getAchievements();
        const filtered = achievements.filter(a => a.id !== id);
        localStorage.setItem(this.storageKey('familyAchievements'), JSON.stringify(filtered));
    },

    // 获取所有活动
    getActivities() {
        return JSON.parse(localStorage.getItem(this.storageKey('familyActivities')) || '[]');
    },

    // 保存活动
    saveActivity(activity) {
        const activities = this.getActivities();
        activity.id = Date.now().toString();
        activities.push(activity);
        localStorage.setItem(this.storageKey('familyActivities'), JSON.stringify(activities));
        return activity;
    },

    // 删除活动
    deleteActivity(id) {
        const activities = this.getActivities();
        const filtered = activities.filter(a => a.id !== id);
        localStorage.setItem(this.storageKey('familyActivities'), JSON.stringify(filtered));
    },

    // 获取时间线数据
    getTimelineData() {
        const timeline = [];
        
        // 添加照片到时间线
        this.getPhotos().forEach(photo => {
            timeline.push({
                id: photo.id,
                date: photo.date,
                title: photo.description || '一起留住的这一刻',
                type: 'photo',
                category: photo.type
            });
        });
        
        // 添加成就到时间线
        this.getAchievements().forEach(achievement => {
            timeline.push({
                id: achievement.id,
                date: achievement.date,
                title: achievement.title,
                type: 'achievement',
                category: 'achievement'
            });
        });
        
        // 添加活动到时间线
        this.getActivities().forEach(activity => {
            timeline.push({
                id: activity.id,
                date: activity.date,
                title: activity.title,
                type: 'activity',
                category: 'activity'
            });
        });
        
        // 按日期排序
        return timeline.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    // 留言板数据
    getMessages() {
        return JSON.parse(localStorage.getItem(this.storageKey('familyMessages')) || '[]');
    },

    saveMessage(message) {
        const messages = this.getMessages();
        message.id = Date.now().toString();
        messages.push(message);
        localStorage.setItem(this.storageKey('familyMessages'), JSON.stringify(messages));
        return message;
    },

    deleteMessage(id) {
        const messages = this.getMessages();
        const filtered = messages.filter(m => m.id !== id);
        localStorage.setItem(this.storageKey('familyMessages'), JSON.stringify(filtered));
    },

    // 按实体（照片/活动）管理留言
    getEntityComments(entityType, entityId) {
        const store = JSON.parse(localStorage.getItem(this.storageKey('familyEntityComments')) || '{}');
        const key = `${entityType}:${entityId}`;
        return store[key] || [];
    },

    saveEntityComment(entityType, entityId, comment) {
        const store = JSON.parse(localStorage.getItem(this.storageKey('familyEntityComments')) || '{}');
        const key = `${entityType}:${entityId}`;
        const list = store[key] || [];
        comment.id = Date.now().toString();
        list.push(comment);
        store[key] = list;
        localStorage.setItem(this.storageKey('familyEntityComments'), JSON.stringify(store));
        return comment;
    },

    deleteEntityComment(entityType, entityId, commentId) {
        const store = JSON.parse(localStorage.getItem(this.storageKey('familyEntityComments')) || '{}');
        const key = `${entityType}:${entityId}`;
        const list = store[key] || [];
        store[key] = list.filter(c => c.id !== commentId);
        localStorage.setItem(this.storageKey('familyEntityComments'), JSON.stringify(store));
    }
};

// DOM操作工具
const DOMUtils = {
    // 创建成员卡片
    createMemberCard(member) {
        const card = document.createElement('div');
        card.className = 'member-card';
        card.dataset.id = member.id;
        
        // 默认头像
        const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23bdc3c7"%3E%3Cpath d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E';
        
        card.innerHTML = `
            <img src="${member.avatar || defaultAvatar}" alt="${member.name}" class="member-avatar">
            <div class="member-info">
                <h3 class="member-name">${member.name}</h3>
                <span class="member-role">${member.role}</span>
                <p class="member-birthday"><i class="fas fa-birthday-cake"></i> ${this.formatDate(member.birthday)}</p>
                ${member.description ? `<p class="member-description">${member.description}</p>` : ''}
                <div class="member-actions">
                    <button class="btn-edit" onclick="App.editMember('${member.id}')"><i class="fas fa-edit"></i> 编辑</button>
                    <button class="btn-delete" onclick="App.deleteMember('${member.id}')"><i class="fas fa-trash"></i> 删除</button>
                </div>
            </div>
        `;
        
        return card;
    },

    // 创建照片卡片
    createPhotoCard(photo) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.dataset.id = photo.id;
        
        const typeMap = {
            birthday: '生日',
            holiday: '节日',
            activity: '活动',
            other: '其他'
        };
        
        const mediaHtml = photo.isVideo
            ? `<video src="${photo.url}" preload="metadata"></video>`
            : `<img src="${photo.url}" alt="照片">`;

        card.innerHTML = `
            ${mediaHtml}
            <div class="photo-overlay">
                <span class="photo-date">${this.formatDate(photo.date)}</span>
                <span class="photo-type">${typeMap[photo.type] || '其他'}</span>
            </div>
        `;
        
        card.addEventListener('click', () => App.viewPhoto(photo.id));
        
        return card;
    },

    // 创建成就项
    createAchievementItem(achievement) {
        const item = document.createElement('div');
        item.className = 'achievement-item';
        item.dataset.id = achievement.id;
        
        item.innerHTML = `
            <div class="achievement-header">
                <h3 class="achievement-title"><i class="fas fa-trophy"></i> ${achievement.title}</h3>
                <span class="achievement-date">${this.formatDate(achievement.date)}</span>
            </div>
            <p class="achievement-member"><i class="fas fa-user"></i> ${achievement.member}</p>
            ${achievement.description ? `<p class="achievement-description">${achievement.description}</p>` : ''}
            ${achievement.image ? `<img src="${achievement.image}" alt="成就照片" class="achievement-image">` : ''}
            <div class="item-actions">
                <button class="btn-secondary" onclick="App.deleteAchievement('${achievement.id}')"><i class="fas fa-trash"></i> 删除</button>
            </div>
        `;
        
        return item;
    },

    // 创建活动项
    createActivityItem(activity) {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.dataset.id = activity.id;
        
        // 生成成员标签
        const memberBadges = activity.members && activity.members.length > 0 
            ? activity.members.map(m => `<span class="member-badge">${m}</span>`).join('')
            : '';
        
        item.innerHTML = `
            <div class="activity-header">
                <h3 class="activity-title"><i class="fas fa-calendar-check"></i> ${activity.title}</h3>
                <span class="activity-date">${this.formatDate(activity.date)}</span>
            </div>
            ${activity.location ? `<p class="activity-location"><i class="fas fa-map-marker-alt"></i> ${activity.location}</p>` : ''}
            ${activity.description ? `<p class="activity-description">${activity.description}</p>` : ''}
            ${memberBadges ? `<div class="activity-members">${memberBadges}</div>` : ''}
            <div class="item-actions">
                <button class="btn-secondary" onclick="App.deleteActivity('${activity.id}')"><i class="fas fa-trash"></i> 删除</button>
            </div>
            <div class="message-form" style="margin-top: 0.75rem;">
                <div class="form-group">
                    <input type="text" class="activity-message-author" placeholder="署名（可留空匿名）">
                </div>
                <div class="form-group">
                    <textarea rows="2" class="activity-message-content" placeholder="给这个活动留个言..."></textarea>
                </div>
                <div class="form-group" style="text-align:right">
                    <button class="btn-primary activity-post-btn">发布留言</button>
                </div>
            </div>
            <div class="messages-container activity-messages"></div>
        `;
        // 绑定活动留言发布
        item.querySelector('.activity-post-btn').addEventListener('click', () => {
            const authorInput = item.querySelector('.activity-message-author');
            const contentInput = item.querySelector('.activity-message-content');
            const author = (authorInput?.value || '').trim();
            const content = (contentInput?.value || '').trim();
            if (!content) {
                NotificationSystem.error('请输入留言内容');
                return;
            }
            FamilyData.saveEntityComment('activity', activity.id, {
                author: author || '匿名',
                content,
                date: new Date().toISOString()
            });
            if (authorInput) authorInput.value = '';
            if (contentInput) contentInput.value = '';
            App.renderActivityComments(item, activity.id);
            NotificationSystem.success('留言已发布');
        });

        // 初始渲染活动留言
        setTimeout(() => App.renderActivityComments(item, activity.id), 0);
        
        return item;
    },

    // 创建时间线项
    createTimelineItem(item) {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        
        const categoryMap = {
            birthday: '生日',
            holiday: '节日',
            activity: '活动',
            achievement: '成就',
            photo: '照片'
        };
        
        timelineItem.innerHTML = `
            <div class="timeline-content">
                <div class="timeline-date">${this.formatDate(item.date)}</div>
                <h3 class="timeline-title">${item.title}</h3>
                <span class="timeline-category">${categoryMap[item.category] || '其他'}</span>
            </div>
        `;
        
        // 点击时间线项可直接上传，日期预填为该项日期
        timelineItem.addEventListener('click', () => {
            if (window.App && typeof window.App.showAddPhotoModalPrefilled === 'function') {
                window.App.showAddPhotoModalPrefilled(item.date, item.category);
            }
        });

        return timelineItem;
    },

    // 格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // 生成随机颜色（用于默认头像）
    generateRandomColor() {
        const colors = ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c'];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    // 清空容器
    clearContainer(container) {
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }
    },

    // 显示空状态
    showEmptyState(container, icon, message, buttonText, buttonId) {
        this.clearContainer(container);
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        
        emptyState.innerHTML = `
            <i class="fas ${icon} fa-4x"></i>
            <p>${message}</p>
            ${buttonText ? `<button class="btn-primary" id="${buttonId}">${buttonText}</button>` : ''}
        `;
        
        container.appendChild(emptyState);
    }
};

// 通知系统
const NotificationSystem = {
    // 显示通知
    show(type, message, duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // 显示通知
        setTimeout(() => {
            notification.classList.add('active');
        }, 10);
        
        // 自动关闭
        setTimeout(() => {
            notification.classList.remove('active');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    },

    success(message) {
        this.show('success', message);
    },

    error(message) {
        this.show('error', message);
    },

    warning(message) {
        this.show('warning', message);
    },

    info(message) {
        this.show('info', message);
    }
};

// 模态框管理
const ModalManager = {
    modals: {},

    // 初始化模态框
    init() {
        const modalElements = document.querySelectorAll('.modal');
        modalElements.forEach(modal => {
            this.modals[modal.id] = modal;
            
            // 关闭按钮事件
            const closeButtons = modal.querySelectorAll('.close-btn, .close-modal');
            closeButtons.forEach(button => {
                button.addEventListener('click', () => this.hide(modal.id));
            });
            
            // 点击背景关闭
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hide(modal.id);
                }
            });
        });
    },

    // 显示模态框
    show(id) {
        if (this.modals[id]) {
            this.modals[id].classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },

    // 隐藏模态框
    hide(id) {
        if (this.modals[id]) {
            this.modals[id].classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    },

    // 清空表单
    clearForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
        }
    }
};

// 图片处理
const ImageProcessor = {
    // 将文件转换为DataURL
    async fileToDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    // 压缩图片
    async compressImage(file, maxWidth = 800, maxHeight = 800) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;
                    
                    // 计算缩放比例
                    if (width > height) {
                        if (width > maxWidth) {
                            height *= maxWidth / width;
                            width = maxWidth;
                        }
                    } else {
                        if (height > maxHeight) {
                            width *= maxHeight / height;
                            height = maxHeight;
                        }
                    }
                    
                    // 创建画布
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // 转换为DataURL
                    resolve(canvas.toDataURL(file.type || 'image/jpeg', 0.8));
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });
    }
};

// 主应用
const App = {
    currentEditingMember: null,
    // 背景图数据
    currentBackgroundImage: null,
    timelineFilterYear: 'all',
    timelineFilterType: 'all',
    // 团体状态
    currentGroupId: null,
    currentGroupName: '',
    currentGroupType: 'family',

    // 初始化应用
    async init() {
        // 初始化数据存储
        FamilyData.init();
        
        // 初始化模态框
        ModalManager.init();
        
        // 确保团体设置（未设置则弹出创建）
        this.ensureGroupSetup();
        
        // 绑定事件
        this.bindEvents();
        
        // 应用已保存的背景图（站点与英雄区）
        try {
            const saved = localStorage.getItem('siteBackgroundImage');
            if (saved) {
                this.applyBackground(saved);
            }
            const savedHero = localStorage.getItem('heroBackgroundImage');
            if (savedHero) {
                this.applyHeroBackground(savedHero);
            }
        } catch (e) {}

        // 渲染页面（兼容Firebase实时模式：若数据API为Promise则交由firebase.js异步渲染）
        try {
            const probe = FamilyData.getMembers();
            const isPromise = probe && typeof probe.then === 'function';
            if (!isPromise) {
                this.renderAll();
                // 仅在本地存储模式下管理示例数据
                this.addSampleDataIfEmpty();
            }
        } catch (e) {
            // 回退到本地渲染
            this.renderAll();
            this.addSampleDataIfEmpty();
        }
    },

    // 团体创建与选择
    ensureGroupSetup() {
        try {
            const raw = localStorage.getItem('currentGroup');
            if (raw) {
                const grp = JSON.parse(raw);
                this.currentGroupId = grp.id;
                this.currentGroupName = grp.name;
                this.currentGroupType = grp.type || 'family';
                return;
            }
        } catch (e) {}
        // 未设置则弹窗引导创建
        ModalManager.show('groupModal');
    },

    saveGroupSetup() {
        const nameInput = document.getElementById('groupNameInput');
        const typeSelect = document.getElementById('groupTypeSelect');
        const name = (nameInput?.value || '').trim();
        const type = typeSelect?.value || 'family';
        if (!name) {
            NotificationSystem.warning('请填写团体名称');
            return;
        }
        const id = Date.now().toString();
        const group = { id, name, type };
        try {
            localStorage.setItem('currentGroup', JSON.stringify(group));
        } catch (e) {}
        this.currentGroupId = id;
        this.currentGroupName = name;
        this.currentGroupType = type;
        ModalManager.hide('groupModal');
        NotificationSystem.success('创建成功');
        // 切换到新团体后刷新页面数据到该作用域
        this.renderAll();
    },

    // 绑定事件
    bindEvents() {
        // 导航菜单切换
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navLinks = document.querySelector('.nav-links');
        
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        
        // 滚动时关闭移动菜单
        window.addEventListener('scroll', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });

        // 英雄区背景更换
        const changeHeroBtn = document.getElementById('changeHeroBgBtn');
        const heroBgFileInput = document.getElementById('heroBackgroundFile');
        if (changeHeroBtn && heroBgFileInput) {
            changeHeroBtn.addEventListener('click', () => heroBgFileInput.click());
            heroBgFileInput.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                    await this.saveHeroBackgroundFromFile(file);
                    // 清空选择，便于再次选择同一文件时触发change
                    e.target.value = '';
                }
            });
        }
        
        // 成员相关按钮
        document.getElementById('addMemberBtn')?.addEventListener('click', () => this.showAddMemberModal());
        document.getElementById('addFirstMemberBtn')?.addEventListener('click', () => this.showAddMemberModal());
        document.getElementById('saveMemberBtn')?.addEventListener('click', () => this.saveMember());
        
        // 照片相关按钮
        document.getElementById('addPhotoBtn')?.addEventListener('click', () => this.showAddPhotoModal());
        document.getElementById('uploadFirstPhotoBtn')?.addEventListener('click', () => this.showAddPhotoModal());
        document.getElementById('savePhotoBtn')?.addEventListener('click', () => this.savePhoto());
        
        // 相册标签切换
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除所有激活状态
                tabBtns.forEach(b => b.classList.remove('active'));
                // 添加当前激活状态
                btn.classList.add('active');
                // 过滤照片
                this.filterPhotos(btn.dataset.tab);
            });
        });
        
        // 成就相关按钮
        document.getElementById('addAchievementBtn')?.addEventListener('click', () => this.showAddAchievementModal());
        document.getElementById('addFirstAchievementBtn')?.addEventListener('click', () => this.showAddAchievementModal());
        document.getElementById('saveAchievementBtn')?.addEventListener('click', () => this.saveAchievement());
        
        // 活动相关按钮
        document.getElementById('addActivityBtn')?.addEventListener('click', () => this.showAddActivityModal());
        document.getElementById('addFirstActivityBtn')?.addEventListener('click', () => this.showAddActivityModal());
        document.getElementById('saveActivityBtn')?.addEventListener('click', () => this.saveActivity());
        
        // 背景相关按钮
        document.getElementById('changeBgBtn')?.addEventListener('click', () => this.showChangeBackgroundModal());
        document.getElementById('saveBackgroundBtn')?.addEventListener('click', () => this.saveBackground());

        // 关闭照片查看模态框
        document.querySelector('#photoViewModal .close-modal')?.addEventListener('click', () => {
            ModalManager.hide('photoViewModal');
        });

        // 时间线筛选事件
        const yearSelect = document.getElementById('timelineYearFilter');
        const typeSelect = document.getElementById('timelineTypeFilter');
        if (yearSelect) {
            yearSelect.addEventListener('change', () => {
                this.timelineFilterYear = yearSelect.value;
                this.renderTimeline();
            });
        }
        if (typeSelect) {
            typeSelect.addEventListener('change', () => {
                this.timelineFilterType = typeSelect.value;
                this.renderTimeline();
            });
        }

        // 留言板发布按钮
        document.getElementById('postMessageBtn')?.addEventListener('click', () => this.postMessage());

        // 团体创建确认按钮
        document.getElementById('createGroupBtn')?.addEventListener('click', () => this.saveGroupSetup());
    },

    // 渲染所有内容
    renderAll() {
        this.renderMembers();
        this.renderPhotos();
        this.renderAchievements();
        this.renderActivities();
        this.renderTimeline();
        this.renderCalendar();
        this.renderMessages();
    },

    // 显示更换背景的模态框
    showChangeBackgroundModal() {
        ModalManager.clearForm('backgroundForm');
        ModalManager.show('backgroundModal');
    },

    // 应用背景图到页面
    applyBackground(dataUrl) {
        this.currentBackgroundImage = dataUrl;
        document.body.style.setProperty('--site-bg-image', `url(${dataUrl})`);
        document.body.classList.add('has-custom-bg');
    },

    // 应用背景图到英雄区
    applyHeroBackground(dataUrl) {
        const hero = document.querySelector('.hero');
        if (!hero) return;
        hero.style.setProperty('--hero-bg-image', `url(${dataUrl})`);
        hero.classList.add('has-custom-bg');
    },

    // 保存背景图（本地存储 + 可选Firebase同步）
    async saveBackground() {
        try {
            const fileInput = document.getElementById('backgroundFile');
            const file = fileInput?.files?.[0];
            if (!file) {
                NotificationSystem.warning('请先选择一张图片');
                return;
            }

            // 压缩到较大尺寸，适合背景图
            const dataUrl = await ImageProcessor.compressImage(file, 1920, 1080);
            this.applyBackground(dataUrl);
            localStorage.setItem('siteBackgroundImage', dataUrl);

            // 可选：同步到Firebase（房间级设置）
            try {
                if (window.firebase && window.COLLAB_ROOM_ID) {
                    const db = firebase.database();
                    await db.ref(`rooms/${COLLAB_ROOM_ID}/settings/backgroundImage`).set(dataUrl);
                }
            } catch (err) {
                // 忽略同步错误，保证本地可用
            }

            NotificationSystem.success('更换成功');
            ModalManager.hide('backgroundModal');
        } catch (e) {
            NotificationSystem.error('背景更新失败，请重试');
        }
    },

    // 从文件保存并应用英雄区背景图
    async saveHeroBackgroundFromFile(file) {
        if (!file) {
            NotificationSystem.warning('请先选择一张图片');
            return;
        }
        try {
            const dataUrl = await ImageProcessor.compressImage(file, 1920, 720);
            this.applyHeroBackground(dataUrl);
            localStorage.setItem('heroBackgroundImage', dataUrl);
            // 可选：同步到Firebase（房间级设置）
            try {
                if (window.firebase && window.COLLAB_ROOM_ID) {
                    const db = firebase.database();
                    await db.ref(`rooms/${COLLAB_ROOM_ID}/settings/heroBackgroundImage`).set(dataUrl);
                }
            } catch (e) {}
            NotificationSystem.success('更换成功');
        } catch (e) {
            NotificationSystem.error('背景更新失败，请重试');
        }
    },

    // 渲染成员列表
    renderMembers() {
        const container = document.getElementById('membersContainer');
        const members = FamilyData.getMembers();
        
        if (members.length === 0) {
            DOMUtils.showEmptyState(container, 'fa-user-plus', '还没有添加成员', '添加第一个成员', 'addFirstMemberBtn');
            return;
        }
        
        DOMUtils.clearContainer(container);
        
        members.forEach(member => {
            const card = DOMUtils.createMemberCard(member);
            container.appendChild(card);
        });
    },

    // 渲染照片列表
    renderPhotos(filter = 'all') {
        const container = document.getElementById('photosContainer');
        let photos = FamilyData.getPhotos();
        
        // 过滤照片
        if (filter !== 'all') {
            photos = photos.filter(photo => photo.type === filter);
        }
        
        if (photos.length === 0) {
            DOMUtils.showEmptyState(container, 'fa-camera', '没有找到照片', '上传照片', 'uploadFirstPhotoBtn');
            return;
        }
        
        DOMUtils.clearContainer(container);
        
        // 按日期排序（最新的在前）
        photos.sort((a, b) => new Date(b.date) - new Date(a.date))
              .forEach(photo => {
                  const card = DOMUtils.createPhotoCard(photo);
                  container.appendChild(card);
              });
    },

    // 过滤照片
    filterPhotos(type) {
        this.renderPhotos(type);
    },

    // 渲染成就列表
    renderAchievements() {
        const container = document.getElementById('achievementsContainer');
        const achievements = FamilyData.getAchievements();
        
        if (achievements.length === 0) {
            DOMUtils.showEmptyState(container, 'fa-star', '还没有添加成就记录', '添加第一个成就', 'addFirstAchievementBtn');
            return;
        }
        
        DOMUtils.clearContainer(container);
        
        // 按日期排序（最新的在前）
        achievements.sort((a, b) => new Date(b.date) - new Date(a.date))
                    .forEach(achievement => {
                        const item = DOMUtils.createAchievementItem(achievement);
                        container.appendChild(item);
                    });
    },

    // 渲染活动列表
    renderActivities() {
        const container = document.getElementById('activitiesContainer');
        const activities = FamilyData.getActivities();
        
        if (activities.length === 0) {
            DOMUtils.showEmptyState(container, 'fa-calendar-check', '还没有我们的活动记录', '一起计划第一场活动', 'addFirstActivityBtn');
            return;
        }
        
        DOMUtils.clearContainer(container);
        
        // 按日期排序（最新的在前）
        activities.sort((a, b) => new Date(b.date) - new Date(a.date))
                 .forEach(activity => {
                     const item = DOMUtils.createActivityItem(activity);
                     container.appendChild(item);
                 });
    },

    // 渲染时间线
    renderTimeline() {
        const container = document.getElementById('timelineContainer');
        const timelineData = FamilyData.getTimelineData();
        
        if (timelineData.length === 0) {
            DOMUtils.showEmptyState(container, 'fa-clock', '还没有一起走过的事件', '', '');
            return;
        }
        
        // 构建年份下拉选项
        const yearSelect = document.getElementById('timelineYearFilter');
        if (yearSelect) {
            const years = Array.from(new Set(timelineData.map(i => new Date(i.date).getFullYear()))).sort((a,b) => b - a);
            yearSelect.innerHTML = '<option value="all">全部年份</option>' + years.map(y => `<option value="${y}">${y}</option>`).join('');
            yearSelect.value = this.timelineFilterYear;
        }

        // 过滤逻辑
        const filtered = timelineData.filter(item => {
            const itemYear = new Date(item.date).getFullYear().toString();
            const matchYear = this.timelineFilterYear === 'all' || itemYear === this.timelineFilterYear;
            const matchType = this.timelineFilterType === 'all' || item.type === this.timelineFilterType;
            return matchYear && matchType;
        });

        DOMUtils.clearContainer(container);
        
        filtered.forEach(item => {
            const timelineItem = DOMUtils.createTimelineItem(item);
            container.appendChild(timelineItem);
        });
    },

        // 渲染共享日历（简版：展示即将到来的事件）
        renderCalendar() {
        const container = document.getElementById('calendarContainer');
        if (!container) return;

        // 收集事件：成员生日、未来活动、未来成就（一般为过去，但保留逻辑）
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const events = [];

        // 成员生日（取下一个生日发生日期）
        FamilyData.getMembers().forEach(member => {
            if (!member.birthday) return;
            const [yyyy, mm, dd] = member.birthday.split('-').map(Number);
            if (!mm || !dd) return;
            const currentYear = new Date().getFullYear();
            let nextDate = new Date(currentYear, mm - 1, dd);
            if (nextDate < today) {
                nextDate = new Date(currentYear + 1, mm - 1, dd);
            }
            events.push({
                title: `${member.name || '成员'} 的生日`,
                date: nextDate.toISOString(),
                type: 'birthday'
            });
        });

        // 未来活动
        FamilyData.getActivities().forEach(act => {
            if (!act.date) return;
            const d = new Date(act.date);
            if (d >= today) {
                events.push({ title: act.title || '我们的活动', date: d.toISOString(), type: 'activity' });
            }
        });

        // 未来成就（通常不为未来，但保留以兼容）
        FamilyData.getAchievements().forEach(a => {
            if (!a.date) return;
            const d = new Date(a.date);
            if (d >= today) {
                events.push({ title: a.title || '我们的成就', date: d.toISOString(), type: 'achievement' });
            }
        });

        // 排序：日期升序，仅展示最近的若干条
        events.sort((a, b) => new Date(a.date) - new Date(b.date));
        const display = events.slice(0, 8);

        // 渲染
        DOMUtils.clearContainer(container);

        if (display.length === 0) {
            DOMUtils.showEmptyState(container, 'fa-calendar-check', '最近还没有计划，不如定一个小目标？', '一起计划一场活动', 'addActivityBtn');
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'upcoming-events';
        const typeText = { birthday: '生日', activity: '活动', achievement: '成就' };

        display.forEach(ev => {
            const card = document.createElement('div');
            card.className = 'event-card';
            card.innerHTML = `
                <div class="event-title">${ev.title}</div>
                <div class="event-date">${DOMUtils.formatDate(ev.date)}</div>
                <span class="event-type">${typeText[ev.type] || '事件'}</span>
            `;
            grid.appendChild(card);
        });

        container.appendChild(grid);
    },

    // 发布留言
    postMessage() {
        const authorInput = document.getElementById('messageAuthor');
        const contentInput = document.getElementById('messageContent');
        const author = (authorInput?.value || '').trim();
        const content = (contentInput?.value || '').trim();

        if (!content) {
            NotificationSystem.error('请输入留言内容');
            return;
        }

        const message = {
            author: author || '匿名',
            content,
            date: new Date().toISOString()
        };

        FamilyData.saveMessage(message);
        if (authorInput) authorInput.value = '';
        if (contentInput) contentInput.value = '';
        this.renderMessages();
        NotificationSystem.success('留言已发布');
    },

    // 渲染留言列表
    renderMessages() {
        const container = document.getElementById('messagesContainer');
        if (!container) return;
        const messages = FamilyData.getMessages();

        DOMUtils.clearContainer(container);

        if (!messages.length) {
            DOMUtils.showEmptyState(container, 'fa-comments', '还没有留言，来写下第一条吧！', '发布留言', 'postMessageBtn');
            return;
        }

        // 最新留言在前
        messages.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(msg => {
            const item = document.createElement('div');
            item.className = 'message-item';
            item.dataset.id = msg.id;
            item.innerHTML = `
                <div class="message-meta">
                    <span>${msg.author || '匿名'}</span>
                    <span>${DOMUtils.formatDate(msg.date)}</span>
                </div>
                <div class="message-content">${msg.content}</div>
                <div class="message-actions">
                    <button class="btn-secondary" data-action="delete">删除</button>
                </div>
            `;
            item.querySelector('[data-action="delete"]').addEventListener('click', () => this.deleteMessage(msg.id));
            container.appendChild(item);
        });
    },

    // 删除留言
    deleteMessage(id) {
        FamilyData.deleteMessage(id);
        this.renderMessages();
        NotificationSystem.success('留言已删除');
    },

    // 显示添加成员模态框
    showAddMemberModal() {
        this.currentEditingMember = null;
        ModalManager.clearForm('memberForm');
        document.querySelector('#memberModal .modal-header h3').textContent = '邀请一位成员加入';
        ModalManager.show('memberModal');
    },

    // 显示编辑成员模态框
    editMember(id) {
        const members = FamilyData.getMembers();
        const member = members.find(m => m.id === id);
        
        if (member) {
            this.currentEditingMember = member;
            document.querySelector('#memberModal .modal-header h3').textContent = '编辑成员';
            
            // 填充表单
            document.getElementById('memberName').value = member.name || '';
            document.getElementById('memberBirthday').value = member.birthday || '';
            document.getElementById('memberRole').value = member.role || '其他';
            document.getElementById('memberDescription').value = member.description || '';
            
            ModalManager.show('memberModal');
        }
    },

    // 保存成员
    async saveMember() {
        const name = document.getElementById('memberName').value.trim();
        const birthday = document.getElementById('memberBirthday').value;
        const role = document.getElementById('memberRole').value;
        const description = document.getElementById('memberDescription').value.trim();
        const avatarFile = document.getElementById('memberAvatar').files[0];
        
        if (!name || !birthday) {
            NotificationSystem.error('请填写必要信息');
            return;
        }
        
        let avatar = '';
        if (avatarFile) {
            try {
                avatar = await ImageProcessor.compressImage(avatarFile);
            } catch (error) {
                NotificationSystem.error('图片处理失败');
                return;
            }
        }
        
        const member = this.currentEditingMember || {};
        member.name = name;
        member.birthday = birthday;
        member.role = role;
        member.description = description;
        
        if (avatar) {
            member.avatar = avatar;
        }
        
        FamilyData.saveMember(member);
        
        ModalManager.hide('memberModal');
        this.renderMembers();
        this.updateMemberSelects();
        
        NotificationSystem.success(this.currentEditingMember ? '成员信息已更新' : '成员已添加');
    },

    // 删除成员
    deleteMember(id) {
        if (confirm('确定要删除这个成员吗？')) {
            FamilyData.deleteMember(id);
            this.renderMembers();
            this.updateMemberSelects();
            NotificationSystem.success('成员已删除');
        }
    },

    // 显示添加照片模态框
    showAddPhotoModal() {
        ModalManager.clearForm('photoForm');
        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('photoDate').value = today;
        // 更新成员选择框
        this.updateMemberSelects();
        ModalManager.show('photoModal');
    },

    // 从时间线打开上传模态，预填日期与类别
    showAddPhotoModalPrefilled(date, category) {
        ModalManager.clearForm('photoForm');
        document.getElementById('photoDate').value = date || new Date().toISOString().split('T')[0];
        if (category) {
            const typeSelect = document.getElementById('photoType');
            if (typeSelect) {
                const validTypes = ['birthday', 'holiday', 'activity', 'other'];
                typeSelect.value = validTypes.includes(category) ? category : 'other';
            }
        }
        this.updateMemberSelects();
        ModalManager.show('photoModal');
    },

    // 保存照片
    async savePhoto() {
        const fileInput = document.getElementById('photoFile');
        const photoType = document.getElementById('photoType').value;
        const photoDate = document.getElementById('photoDate').value;
        const photoDescription = document.getElementById('photoDescription').value.trim();
        const tagsInput = document.getElementById('photoTags');
        const memberSelect = document.getElementById('photoMembers');
        const selectedMembers = Array.from(memberSelect.selectedOptions).map(option => option.textContent);
        const files = Array.from(fileInput.files || []);
        
        if (!files.length || !photoDate) {
            NotificationSystem.error('请至少选择一个文件并填写日期');
            return;
        }
        
        const tags = (tagsInput?.value || '').split(/[\s,]+/).filter(Boolean);
        
        try {
            for (const file of files) {
                const isVideo = file.type && file.type.startsWith('video/');
                const photoUrl = isVideo
                    ? await ImageProcessor.fileToDataURL(file)
                    : await ImageProcessor.compressImage(file, 1200, 1200);
                const photo = {
                    url: photoUrl,
                    isVideo,
                    type: photoType,
                    date: photoDate,
                    description: photoDescription,
                    tags,
                    members: selectedMembers
                };
                FamilyData.savePhoto(photo);
            }
            
            ModalManager.hide('photoModal');
            this.renderPhotos();
            this.renderTimeline();
            
            NotificationSystem.success('添加成功');
        } catch (error) {
            NotificationSystem.error('上传失败');
        }
    },

    // 查看照片
    viewPhoto(id) {
        const photos = FamilyData.getPhotos();
        const photo = photos.find(p => p.id === id);
        
        if (photo) {
            document.getElementById('photoViewImage').src = photo.url;
            document.getElementById('photoViewDescription').textContent = photo.description || '无描述';
            document.getElementById('photoViewDate').textContent = `拍摄日期: ${DOMUtils.formatDate(photo.date)}`;
            
            const typeMap = {
                birthday: '生日照片',
                holiday: '节日照片',
                activity: '活动照片',
                other: '其他照片'
            };
            
            document.getElementById('photoViewTitle').textContent = typeMap[photo.type] || '照片查看';
            
            if (photo.members && photo.members.length > 0) {
                document.getElementById('photoViewMembers').textContent = `相关成员: ${photo.members.join(', ')}`;
            } else {
                document.getElementById('photoViewMembers').textContent = '';
            }
            // 渲染照片留言
            this.renderPhotoComments(photo.id);
            // 绑定发布按钮
            const btn = document.getElementById('postPhotoMessageBtn');
            btn.onclick = () => this.postPhotoComment(photo.id);

            ModalManager.show('photoViewModal');
        }
    },

    // 发布照片留言
    postPhotoComment(photoId) {
        const authorInput = document.getElementById('photoMessageAuthor');
        const contentInput = document.getElementById('photoMessageContent');
        const author = (authorInput?.value || '').trim();
        const content = (contentInput?.value || '').trim();
        if (!content) {
            NotificationSystem.error('请输入留言内容');
            return;
        }
        FamilyData.saveEntityComment('photo', photoId, {
            author: author || '匿名',
            content,
            date: new Date().toISOString()
        });
        if (authorInput) authorInput.value = '';
        if (contentInput) contentInput.value = '';
        this.renderPhotoComments(photoId);
        NotificationSystem.success('留言已发布');
    },

    // 渲染照片留言列表
    renderPhotoComments(photoId) {
        const container = document.getElementById('photoMessagesContainer');
        if (!container) return;
        const messages = FamilyData.getEntityComments('photo', photoId);
        DOMUtils.clearContainer(container);
        if (!messages.length) {
            DOMUtils.showEmptyState(container, 'fa-comments', '这张照片还没有留言', '', '');
            return;
        }
        messages.sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(msg => {
            const item = document.createElement('div');
            item.className = 'message-item';
            item.dataset.id = msg.id;
            item.innerHTML = `
                <div class="message-meta">
                    <span>${msg.author || '匿名'}</span>
                    <span>${DOMUtils.formatDate(msg.date)}</span>
                </div>
                <div class="message-content">${msg.content}</div>
                <div class="message-actions">
                    <button class="btn-secondary" data-action="delete">删除</button>
                </div>
            `;
            item.querySelector('[data-action="delete"]').addEventListener('click', () => {
                FamilyData.deleteEntityComment('photo', photoId, msg.id);
                this.renderPhotoComments(photoId);
                NotificationSystem.success('留言已删除');
            });
            container.appendChild(item);
        });
    },

    // 渲染活动留言列表（嵌入在活动项内）
    renderActivityComments(activityItemEl, activityId) {
        if (!activityItemEl) return;
        const container = activityItemEl.querySelector('.activity-messages');
        if (!container) return;
        const messages = FamilyData.getEntityComments('activity', activityId);
        DOMUtils.clearContainer(container);
        if (!messages.length) {
            DOMUtils.showEmptyState(container, 'fa-comments', '这个活动还没有留言', '', '');
            return;
        }
        messages
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .forEach(msg => {
                const item = document.createElement('div');
                item.className = 'message-item';
                item.dataset.id = msg.id;
                item.innerHTML = `
                    <div class="message-meta">
                        <span>${msg.author || '匿名'}</span>
                        <span>${DOMUtils.formatDate(msg.date)}</span>
                    </div>
                    <div class="message-content">${msg.content}</div>
                    <div class="message-actions">
                        <button class="btn-secondary" data-action="delete">删除</button>
                    </div>
                `;
                item.querySelector('[data-action="delete"]').addEventListener('click', () => {
                    FamilyData.deleteEntityComment('activity', activityId, msg.id);
                    this.renderActivityComments(activityItemEl, activityId);
                    NotificationSystem.success('留言已删除');
                });
                container.appendChild(item);
            });
    },

    // 显示添加成就模态框
    showAddAchievementModal() {
        ModalManager.clearForm('achievementForm');
        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('achievementDate').value = today;
        // 更新成员选择框
        this.updateMemberSelects();
        ModalManager.show('achievementModal');
    },

    // 保存成就
    async saveAchievement() {
        const title = document.getElementById('achievementTitle').value.trim();
        const memberSelect = document.getElementById('achievementMember');
        const member = memberSelect.options[memberSelect.selectedIndex]?.textContent;
        const date = document.getElementById('achievementDate').value;
        const description = document.getElementById('achievementDescription').value.trim();
        const imageFile = document.getElementById('achievementImage').files[0];
        
        if (!title || !member || !date) {
            NotificationSystem.error('请填写必要信息');
            return;
        }
        
        let image = '';
        if (imageFile) {
            try {
                image = await ImageProcessor.compressImage(imageFile);
            } catch (error) {
                NotificationSystem.error('图片处理失败');
                return;
            }
        }
        
        const achievement = {
            title,
            member,
            date,
            description,
            image
        };
        
        FamilyData.saveAchievement(achievement);
        
        ModalManager.hide('achievementModal');
        this.renderAchievements();
        this.renderTimeline();
        
        NotificationSystem.success('成就已添加');
    },

    // 删除成就
    deleteAchievement(id) {
        if (confirm('确定要删除这个成就吗？')) {
            FamilyData.deleteAchievement(id);
            this.renderAchievements();
            this.renderTimeline();
            NotificationSystem.success('成就已删除');
        }
    },

    // 显示添加活动模态框
    showAddActivityModal() {
        ModalManager.clearForm('activityForm');
        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('activityDate').value = today;
        // 更新成员选择框
        this.updateMemberSelects();
        ModalManager.show('activityModal');
    },

    // 保存活动
    saveActivity() {
        const title = document.getElementById('activityTitle').value.trim();
        const date = document.getElementById('activityDate').value;
        const location = document.getElementById('activityLocation').value.trim();
        const description = document.getElementById('activityDescription').value.trim();
        const memberSelect = document.getElementById('activityMembers');
        const members = Array.from(memberSelect.selectedOptions).map(option => option.textContent);
        
        if (!title || !date) {
            NotificationSystem.error('请填写必要信息');
            return;
        }
        
        const activity = {
            title,
            date,
            location,
            description,
            members
        };
        
        FamilyData.saveActivity(activity);
        
        ModalManager.hide('activityModal');
        this.renderActivities();
        this.renderTimeline();
        
        NotificationSystem.success('活动已添加');
    },

    // 删除活动
    deleteActivity(id) {
        if (confirm('确定要删除这个活动吗？')) {
            FamilyData.deleteActivity(id);
            this.renderActivities();
            this.renderTimeline();
            NotificationSystem.success('活动已删除');
        }
    },

    // 更新所有成员选择框
    updateMemberSelects() {
        const members = FamilyData.getMembers();
        
        // 更新照片模态框的成员选择
        const photoMembersSelect = document.getElementById('photoMembers');
        if (photoMembersSelect) {
            photoMembersSelect.innerHTML = '';
            members.forEach(member => {
                const option = document.createElement('option');
                option.value = member.id;
                option.textContent = member.name;
                photoMembersSelect.appendChild(option);
            });
        }
        
        // 更新成就模态框的成员选择
        const achievementMemberSelect = document.getElementById('achievementMember');
        if (achievementMemberSelect) {
            achievementMemberSelect.innerHTML = '';
            members.forEach(member => {
                const option = document.createElement('option');
                option.value = member.id;
                option.textContent = member.name;
                achievementMemberSelect.appendChild(option);
            });
        }
        
        // 更新活动模态框的成员选择
        const activityMembersSelect = document.getElementById('activityMembers');
        if (activityMembersSelect) {
            activityMembersSelect.innerHTML = '';
            members.forEach(member => {
                const option = document.createElement('option');
                option.value = member.id;
                option.textContent = member.name;
                activityMembersSelect.appendChild(option);
            });
        }
    },

    // 添加示例数据（如果没有数据）
    addSampleDataIfEmpty() {
        const members = FamilyData.getMembers();
        
        if (members.length === 0) {
            // 添加示例家庭成员
            const sampleMembers = [
                {
                    id: '1',
                    name: '张三',
                    birthday: '1985-05-20',
                    role: '爸爸',
                    description: '家庭的顶梁柱，热爱运动和摄影。',
                    avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"%3E%3Cpath d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E'
                },
                {
                    id: '2',
                    name: '李四',
                    birthday: '1987-09-15',
                    role: '妈妈',
                    description: '温柔贤惠，喜欢烹饪和园艺。',
                    avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23e74c3c"%3E%3Cpath d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E'
                },
                {
                    id: '3',
                    name: '小明',
                    birthday: '2010-03-10',
                    role: '儿子',
                    description: '活泼开朗，喜欢踢足球和画画。',
                    avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%232ecc71"%3E%3Cpath d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E'
                }
            ];
            
            sampleMembers.forEach(member => {
                FamilyData.saveMember(member);
            });
            
            // 添加示例成就
            const sampleAchievements = [
                {
                    id: '101',
                    title: '小明获得校级绘画比赛一等奖',
                    member: '小明',
                    date: '2024-04-15',
                    description: '小明在学校组织的春季绘画比赛中表现出色，获得了低年级组一等奖。'
                },
                {
                    id: '102',
                    title: '张三完成马拉松比赛',
                    member: '张三',
                    date: '2024-03-20',
                    description: '张三成功完成了人生第一个全程马拉松比赛，用时4小时30分钟。'
                }
            ];
            
            sampleAchievements.forEach(achievement => {
                FamilyData.saveAchievement(achievement);
            });
            
            // 添加示例活动
            const sampleActivities = [
                {
                    id: '201',
                    title: '家庭春游',
                    date: '2024-04-05',
                    location: '城市公园',
                    description: '全家一起去公园野餐，放风筝，度过了愉快的一天。',
                    members: ['张三', '李四', '小明']
                }
            ];
            
            sampleActivities.forEach(activity => {
                FamilyData.saveActivity(activity);
            });
            
            // 重新渲染页面
            this.renderAll();
            this.updateMemberSelects();
        }
    }
};

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    App.init();

    // 解析房间ID并显示在导航栏（与firebase.js保持一致）
    try {
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('room');
        const fromHash = window.location.hash ? window.location.hash.slice(1) : null;
        const roomId = (fromQuery || fromHash || 'family-default').trim();
        window.COLLAB_ROOM_ID = roomId;
        const indicator = document.getElementById('currentRoomId');
        if (indicator) indicator.textContent = roomId;
    } catch (e) {}

    // 复制协作链接
    const shareBtn = document.getElementById('shareLinkBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const url = window.location.href;
            try {
                await navigator.clipboard.writeText(url);
                NotificationSystem.success('协作链接已复制到剪贴板');
            } catch (err) {
                const textarea = document.createElement('textarea');
                textarea.value = url;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                NotificationSystem.success('协作链接已复制');
            }
        });
    }

    // 新建协作房间
    const newRoomBtn = document.getElementById('newRoomBtn');
    if (newRoomBtn) {
        newRoomBtn.addEventListener('click', () => {
            const randomId = 'room-' + Math.random().toString(36).slice(2, 8);
            const base = window.location.origin + window.location.pathname;
            const newUrl = `${base}?room=${randomId}`;
            window.location.href = newUrl;
        });
    }
});

// 暴露App到全局，以便在HTML中直接调用
window.App = App;