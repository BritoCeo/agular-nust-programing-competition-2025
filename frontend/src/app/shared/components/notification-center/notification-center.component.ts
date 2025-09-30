import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService, Notification, NotificationType } from '../../../core/services/notification.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-notification-center',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatMenuModule,
    MatDividerModule,
    MatChipsModule,
    MatTooltipModule
  ],
  template: `
    <button mat-icon-button [matMenuTriggerFor]="notificationMenu" class="notification-button">
      <mat-icon [matBadge]="unreadCount" matBadgeColor="warn" matBadgeSize="small">
        notifications
      </mat-icon>
    </button>

    <mat-menu #notificationMenu="matMenu" class="notification-menu">
      <div class="notification-header">
        <h3>Notifications</h3>
        <div class="header-actions">
          <button mat-icon-button (click)="markAllAsRead()" [disabled]="unreadCount === 0" matTooltip="Mark all as read">
            <mat-icon>done_all</mat-icon>
          </button>
          <button mat-icon-button (click)="clearAll()" [disabled]="notifications.length === 0" matTooltip="Clear all">
            <mat-icon>clear_all</mat-icon>
          </button>
        </div>
      </div>

      <mat-divider></mat-divider>

      <div class="notification-list" *ngIf="notifications.length > 0; else noNotifications">
        <div 
          class="notification-item" 
          *ngFor="let notification of notifications; trackBy: trackByNotificationId"
          [class.unread]="!notification.read"
          (click)="markAsRead(notification.id)">
          
          <div class="notification-icon">
            <mat-icon [class]="getNotificationIconClass(notification.type)">
              {{ getNotificationIcon(notification.type) }}
            </mat-icon>
          </div>

          <div class="notification-content">
            <div class="notification-title">{{ notification.title }}</div>
            <div class="notification-message">{{ notification.message }}</div>
            <div class="notification-meta">
              <span class="notification-time">{{ formatTime(notification.timestamp) }}</span>
              <mat-chip-set *ngIf="!notification.read">
                <mat-chip class="unread-chip">New</mat-chip>
              </mat-chip-set>
            </div>
          </div>

          <div class="notification-actions">
            <button mat-icon-button (click)="removeNotification(notification.id); $event.stopPropagation()" matTooltip="Remove">
              <mat-icon>close</mat-icon>
            </button>
            <button 
              mat-icon-button 
              (click)="executeAction(notification); $event.stopPropagation()" 
              *ngIf="notification.action"
              matTooltip="{{ notification.action.label }}">
              <mat-icon>play_arrow</mat-icon>
            </button>
          </div>
        </div>
      </div>

      <ng-template #noNotifications>
        <div class="no-notifications">
          <mat-icon>notifications_off</mat-icon>
          <p>No notifications</p>
        </div>
      </ng-template>

      <mat-divider></mat-divider>

      <div class="notification-footer">
        <button mat-button (click)="viewAllNotifications()">
          View All Notifications
        </button>
      </div>
    </mat-menu>
  `,
  styles: [`
    .notification-button {
      position: relative;
    }

    .notification-menu {
      width: 400px;
      max-height: 500px;
    }

    .notification-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: #f5f5f5;
    }

    .notification-header h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 0.5rem;
    }

    .notification-list {
      max-height: 300px;
      overflow-y: auto;
    }

    .notification-item {
      display: flex;
      align-items: flex-start;
      padding: 1rem;
      border-bottom: 1px solid #e0e0e0;
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .notification-item:hover {
      background-color: #f5f5f5;
    }

    .notification-item.unread {
      background-color: #e3f2fd;
      border-left: 4px solid #2196f3;
    }

    .notification-icon {
      margin-right: 1rem;
      margin-top: 0.25rem;
    }

    .notification-icon mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .notification-icon .info {
      color: #2196f3;
    }

    .notification-icon .success {
      color: #4caf50;
    }

    .notification-icon .warning {
      color: #ff9800;
    }

    .notification-icon .error {
      color: #f44336;
    }

    .notification-icon .system {
      color: #9c27b0;
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-title {
      font-weight: 600;
      font-size: 0.9rem;
      margin-bottom: 0.25rem;
      color: #333;
    }

    .notification-message {
      font-size: 0.8rem;
      color: #666;
      line-height: 1.4;
      margin-bottom: 0.5rem;
    }

    .notification-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.75rem;
      color: #999;
    }

    .unread-chip {
      background-color: #ff5722;
      color: white;
      font-size: 0.7rem;
      height: 20px;
    }

    .notification-actions {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .notification-actions button {
      width: 32px;
      height: 32px;
      line-height: 32px;
    }

    .notification-actions mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .no-notifications {
      text-align: center;
      padding: 2rem;
      color: #999;
    }

    .no-notifications mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 1rem;
    }

    .notification-footer {
      padding: 1rem;
      text-align: center;
      background: #f5f5f5;
    }

    .notification-footer button {
      width: 100%;
    }

    /* Custom scrollbar */
    .notification-list::-webkit-scrollbar {
      width: 6px;
    }

    .notification-list::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    .notification-list::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;
    }

    .notification-list::-webkit-scrollbar-thumb:hover {
      background: #a8a8a8;
    }
  `]
})
export class NotificationCenterComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  unreadCount = 0;

  private destroy$ = new Subject<void>();

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        this.notifications = notifications;
      });

    this.notificationService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => {
        this.unreadCount = count;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  markAsRead(notificationId: string): void {
    this.notificationService.markAsRead(notificationId);
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead();
  }

  removeNotification(notificationId: string): void {
    this.notificationService.removeNotification(notificationId);
  }

  clearAll(): void {
    this.notificationService.clearAllNotifications();
  }

  executeAction(notification: Notification): void {
    if (notification.action) {
      notification.action.callback();
      this.markAsRead(notification.id);
    }
  }

  viewAllNotifications(): void {
    // Navigate to full notifications page
    console.log('Navigate to all notifications page');
  }

  getNotificationIcon(type: NotificationType): string {
    switch (type) {
      case NotificationType.SUCCESS:
        return 'check_circle';
      case NotificationType.WARNING:
        return 'warning';
      case NotificationType.ERROR:
        return 'error';
      case NotificationType.SYSTEM:
        return 'settings';
      default:
        return 'info';
    }
  }

  getNotificationIconClass(type: NotificationType): string {
    return type.toLowerCase();
  }

  formatTime(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) {
      return 'Just now';
    } else if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return `${days}d ago`;
    }
  }

  trackByNotificationId(index: number, notification: Notification): string {
    return notification.id;
  }
}
